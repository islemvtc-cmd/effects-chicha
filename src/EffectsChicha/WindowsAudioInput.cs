using System.Runtime.InteropServices;
using NAudio;
using NAudio.CoreAudioApi;
using NAudio.Wave;

namespace EffectsChicha;

internal abstract class WindowsAudioInput : IDisposable
{
    internal const int Unavailable = unchecked((int)0x8889000F);
    internal const int Incompatible = unchecked((int)0x80070057);
    private const int Invalidated = unchecked((int)0x88890004);
    private const int UnsupportedFormat = unchecked((int)0x88890008);
    private const int AccessDenied = unchecked((int)0x80070005);
    private const int ServiceStopped = unchecked((int)0x88890010);
    private const int DeviceBusy = unchecked((int)0x8889000A);
    private const int NotFound = unchecked((int)0x80070490);

    protected WindowsAudioInput(string label) => Label = label;

    public string Label { get; }
    public Signal Signal { get; } = new();
    public virtual void Poll() { }
    public abstract void Dispose();

    public static WindowsAudioInput Open(string selection, Action<WindowsAudioInput, Exception?> stopped)
    {
        bool playback = selection.StartsWith("out:", StringComparison.Ordinal);
        if (!playback && !selection.StartsWith("in:", StringComparison.Ordinal))
            throw new ArgumentException("Choisissez une source dans la liste.");

        using var devices = new MMDeviceEnumerator();
        var flow = playback ? DataFlow.Render : DataFlow.Capture;
        using var endpoint = selection.Length > 4
            ? devices.GetDevice(selection[4..])
            : devices.GetDefaultAudioEndpoint(flow, Role.Multimedia);
        if (endpoint.DataFlow != flow)
            throw new ArgumentException("Cette source ne correspond pas au type sélectionné.");
        if (endpoint.State != DeviceState.Active)
            throw new COMException("Le périphérique n’est plus actif.", Invalidated);

        var id = endpoint.ID;
        var name = endpoint.FriendlyName;
        Exception last;
        try
        {
            return WasapiInput.Open(devices, id, name, playback, TimeSpan.FromMilliseconds(100).Ticks);
        }
        catch (Exception ex) when (CanRetry(ex))
        {
            last = ex;
        }

        // Open a fresh audio client before each Initialize attempt.
        try
        {
            return WasapiInput.Open(devices, id, name, playback, 0);
        }
        catch (Exception ex) when (CanRetry(ex))
        {
            last = ex;
        }

        if (!playback && LegacyInput.FindDevice(id) is int waveInDevice)
        {
            try { return LegacyInput.Open(waveInDevice, name, stopped); }
            catch (MmException ex) when (ex.Result == MmResult.WaveBadFormat) { throw last; }
        }
        throw last;
    }

    private static bool CanRetry(Exception error) => error.HResult is Unavailable
        or Incompatible or Invalidated or UnsupportedFormat;

    public static string Describe(Exception error, bool playback)
    {
        var help = error.HResult switch
        {
            AccessDenied when !playback => "Autorisez le microphone pour les applications de bureau dans Confidentialité et sécurité.",
            ServiceStopped => "Le service Audio Windows est arrêté.",
            DeviceBusy => "Le périphérique est occupé. Fermez l’application qui l’utilise en mode exclusif.",
            Invalidated or NotFound => "Le périphérique a été déconnecté. Cliquez sur Actualiser et choisissez la source.",
            Unavailable or Incompatible or UnsupportedFormat when playback =>
                "Windows ne peut pas ouvrir cette sortie. Vérifiez qu’elle lit du son dans Paramètres > Système > Son, puis réessayez.",
            Unavailable or Incompatible or UnsupportedFormat =>
                "Windows ne peut pas ouvrir cette entrée. Testez le micro dans Paramètres > Système > Son > Entrée.",
            _ => error.Message
        };
        return $"{help} (0x{error.HResult:X8})";
    }

    private sealed class WasapiInput : WindowsAudioInput
    {
        private readonly MMDevice endpoint;
        private readonly AudioClient client;
        private readonly AudioCaptureClient packets;
        private readonly WaveFormat format;
        private readonly bool floatSamples;
        private byte[] buffer = Array.Empty<byte>();
        private bool disposed;

        private static readonly Guid FloatSubformat = new("00000003-0000-0010-8000-00aa00389b71");
        private static readonly Guid PcmSubformat = new("00000001-0000-0010-8000-00aa00389b71");

        private WasapiInput(MMDevice endpoint, AudioClient client, AudioCaptureClient packets,
            WaveFormat format, bool floatSamples, string name, bool playback) : base(
                playback ? $"Sortie active · {name}. Lancez la lecture sur cette sortie pour voir le signal."
                    : $"Entrée active · {name}")
        {
            this.endpoint = endpoint;
            this.client = client;
            this.packets = packets;
            this.format = format;
            this.floatSamples = floatSamples;
            Signal.Reset(format.SampleRate);
        }

        public static WasapiInput Open(MMDeviceEnumerator devices, string id, string name, bool playback, long duration)
        {
            var endpoint = devices.GetDevice(id);
            AudioClient? client = null;
            try
            {
                client = endpoint.AudioClient;
                var format = client.MixFormat;
                var floatSamples = format.Encoding == WaveFormatEncoding.IeeeFloat
                    || format is WaveFormatExtensible f && f.SubFormat == FloatSubformat;
                var pcm = format.Encoding == WaveFormatEncoding.Pcm
                    || format is WaveFormatExtensible p && p.SubFormat == PcmSubformat;
                if (!(floatSamples && format.BitsPerSample is 32 or 64)
                    && !(pcm && format.BitsPerSample is 8 or 16 or 24 or 32))
                    throw new COMException("Format audio non pris en charge.", UnsupportedFormat);

                var flags = playback ? AudioClientStreamFlags.Loopback : AudioClientStreamFlags.None;
                client.Initialize(AudioClientShareMode.Shared, flags, duration, 0, format, Guid.Empty);
                var input = new WasapiInput(endpoint, client, client.AudioCaptureClient, format, floatSamples, name, playback);
                client.Start();
                return input;
            }
            catch
            {
                try { client?.Dispose(); }
                finally { endpoint.Dispose(); }
                throw;
            }
        }

        public override void Poll()
        {
            for (int i = 0; i < 32 && packets.GetNextPacketSize() > 0; i++)
            {
                var data = packets.GetBuffer(out var frames, out var flags);
                if (frames == 0) return;
                try
                {
                    var bytes = checked(frames * format.BlockAlign);
                    if (buffer.Length < bytes) buffer = new byte[bytes];
                    if (data == IntPtr.Zero || (flags & AudioClientBufferFlags.Silent) != 0)
                    {
                        if (format.BitsPerSample == 8) Array.Fill(buffer, (byte)128, 0, bytes);
                        else Array.Clear(buffer, 0, bytes);
                    }
                    else Marshal.Copy(data, buffer, 0, bytes);
                    Signal.Ingest(buffer, bytes, format.BlockAlign, format.Channels, format.BitsPerSample, floatSamples);
                }
                finally { packets.ReleaseBuffer(frames); }
            }
        }

        public override void Dispose()
        {
            if (disposed) return;
            disposed = true;
            try { client.Stop(); }
            catch (COMException) { /* A disconnected endpoint can already be stopped. */ }
            finally
            {
                try { client.Dispose(); }
                finally { endpoint.Dispose(); }
            }
        }
    }

    private sealed class LegacyInput : WindowsAudioInput
    {
        private const uint QueryEndpointId = 0x0800 + 17;
        private const uint QueryEndpointIdSize = 0x0800 + 18;
        private readonly WaveInEvent wave;

        [DllImport("winmm.dll", EntryPoint = "waveInMessage")]
        private static extern uint WaveInSize(IntPtr device, uint message, ref UIntPtr byteCount, UIntPtr unused);

        [DllImport("winmm.dll", EntryPoint = "waveInMessage")]
        private static extern uint WaveInId(IntPtr device, uint message, IntPtr buffer, UIntPtr byteCount);

        public static int? FindDevice(string endpointId)
        {
            for (int i = 0; i < WaveInEvent.DeviceCount; i++)
            {
                var handle = new IntPtr(i);
                UIntPtr bytes = UIntPtr.Zero;
                if (WaveInSize(handle, QueryEndpointIdSize, ref bytes, UIntPtr.Zero) != 0
                    || bytes.ToUInt64() is < 2 or > 4096) continue;
                var memory = Marshal.AllocHGlobal((int)bytes.ToUInt64());
                try
                {
                    if (WaveInId(handle, QueryEndpointId, memory, bytes) == 0
                        && string.Equals(Marshal.PtrToStringUni(memory, (int)bytes.ToUInt64() / 2)?.TrimEnd('\0'),
                            endpointId, StringComparison.OrdinalIgnoreCase))
                        return i;
                }
                finally { Marshal.FreeHGlobal(memory); }
            }
            return null;
        }

        private LegacyInput(WaveInEvent wave, WaveFormat format, string name, Action<WindowsAudioInput, Exception?> stopped)
            : base($"Entrée active (compatibilité) · {name}")
        {
            this.wave = wave;
            Signal.Reset(format.SampleRate);
            wave.DataAvailable += (_, p) =>
                Signal.Ingest(p.Buffer, p.BytesRecorded, format.BlockAlign, format.Channels, 16, false);
            wave.RecordingStopped += (_, result) => stopped(this, result.Exception);
        }

        public static LegacyInput Open(int device, string name, Action<WindowsAudioInput, Exception?> stopped)
        {
            int channels = WaveInEvent.GetCapabilities(device).Channels >= 2 ? 2 : 1;
            var formats = new[] { (48000, channels), (44100, channels), (48000, 1), (44100, 1) }.Distinct();
            MmException? badFormat = null;
            foreach (var (rate, count) in formats)
            {
                var format = new WaveFormat(rate, 16, count);
                var wave = new WaveInEvent
                {
                    DeviceNumber = device, WaveFormat = format, BufferMilliseconds = 30, NumberOfBuffers = 4
                };
                try
                {
                    var input = new LegacyInput(wave, format, name, stopped);
                    wave.StartRecording();
                    return input;
                }
                catch (MmException ex) when (ex.Result == MmResult.WaveBadFormat)
                {
                    badFormat = ex;
                    wave.Dispose();
                }
                catch
                {
                    wave.Dispose();
                    throw;
                }
            }
            throw (Exception?)badFormat ?? new InvalidOperationException("Aucun format d’entrée compatible.");
        }

        public override void Dispose() => wave.Dispose();
    }
}
