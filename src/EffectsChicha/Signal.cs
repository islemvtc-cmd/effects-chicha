namespace EffectsChicha;

internal sealed record Spectrum(float[] Wave, float[] Bands, float Energy, float Level);

internal sealed class Signal
{
    private const int Size = 2048;
    private readonly object gate = new();
    private readonly float[] primary = new float[Size], secondary = new float[Size];
    private readonly float[] left = new float[Size], right = new float[Size];
    private readonly double[] real = new double[Size], imaginary = new double[Size];
    private readonly double[] magnitudes = new double[Size / 2];
    private readonly float[] smoothed = new float[64];
    private readonly double[] window = Enumerable.Range(0, Size)
        .Select(i => .5 - .5 * Math.Cos(2 * Math.PI * i / (Size - 1))).ToArray();
    private readonly float[] visibleWave = new float[1024];
    private int cursor, sampleRate = 48000;
    private long mostRecent;
    private float envelope;
    private float reference = .22f;

    public void Reset(int rate)
    {
        lock (gate)
        {
            Array.Clear(primary); Array.Clear(secondary);
            cursor = 0;
            sampleRate = rate;
            mostRecent = 0;
        }
        Array.Clear(smoothed);
        envelope = 0;
        reference = .22f;
    }

    public void Ingest(byte[] data, int bytes, int bytesPerFrame, int channels, int bits, bool ieee)
    {
        var bytesPerSample = (bits + 7) / 8;
        if (bytesPerFrame < bytesPerSample * channels || channels < 1) return;
        lock (gate)
        {
            for (int i = 0; i + bytesPerFrame <= bytes; i += bytesPerFrame)
            {
                primary[cursor] = Decode(data, i, bits, ieee);
                secondary[cursor] = channels == 1 ? primary[cursor] : Decode(data, i + bytesPerSample, bits, ieee);
                cursor = (cursor + 1) & (Size - 1);
            }
            mostRecent = Environment.TickCount64;
        }
    }

    private static float Decode(byte[] data, int offset, int bits, bool ieee)
    {
        float value = (bits, ieee) switch
        {
            (32, true) => BitConverter.ToSingle(data, offset),
            (64, true) => (float)BitConverter.ToDouble(data, offset),
            (8, false) => (data[offset] - 128) / 128f,
            (16, false) => BitConverter.ToInt16(data, offset) / 32768f,
            (24, false) => (((data[offset] | data[offset + 1] << 8 | data[offset + 2] << 16) << 8) >> 8) / 8388608f,
            (32, false) => BitConverter.ToInt32(data, offset) / 2147483648f,
            _ => 0
        };
        return float.IsFinite(value) ? Math.Clamp(value, -1, 1) : 0;
    }

    public Spectrum Read()
    {
        int rate;
        lock (gate)
        {
            rate = sampleRate;
            if (mostRecent == 0 || Environment.TickCount64 - mostRecent > 180)
            {
                Array.Clear(left); Array.Clear(right);
            }
            else
            {
                for (int i = 0; i < Size; i++)
                {
                    left[i] = primary[(cursor + i) & (Size - 1)];
                    right[i] = secondary[(cursor + i) & (Size - 1)];
                }
            }
        }
        double l = 0, r = 0;
        for (int i = 0; i < Size; i++) { l += left[i] * left[i]; r += right[i] * right[i]; }
        var rms = (float)Math.Sqrt((l + r) / (2 * Size));
        reference = Math.Max(.07f, Math.Max(rms * 2.7f, reference * .991f));
        var level = Math.Clamp(rms * 2.8f, 0, 1);
        var visible = l >= r ? left : right;
        for (int i = 0; i < visibleWave.Length; i++)
            visibleWave[i] = Math.Clamp(visible[Size - visibleWave.Length + i] * .38f / reference, -1, 1);

        Array.Clear(magnitudes);
        Calculate(left); Calculate(right);
        var top = Math.Min(15000d, rate * .47);
        var lowPeak = 0f;
        for (int i = 0; i < smoothed.Length; i++)
        {
            var a = Math.Max(1, (int)Math.Floor(35 * Math.Pow(top / 35, i / 64d) * Size / rate));
            var b = Math.Min(Size / 2, Math.Max(a + 1, (int)Math.Ceiling(35 * Math.Pow(top / 35, (i + 1) / 64d) * Size / rate)));
            double peak = 0;
            for (int j = a; j < b; j++) peak = Math.Max(peak, magnitudes[j]);
            var value = (float)Math.Clamp(Math.Log10(1 + peak * 18 / reference) * .79, 0, 1);
            if (rms < .00018f) value = 0;
            smoothed[i] += (value - smoothed[i]) * (value > smoothed[i] ? .63f : .32f);
            if (i < 16) lowPeak = Math.Max(lowPeak, smoothed[i]);
        }
        var target = Math.Clamp(Math.Max(rms * .92f / reference, lowPeak * .93f), 0, 1);
        envelope += (target - envelope) * (target > envelope ? .70f : .38f);
        return new Spectrum(visibleWave, smoothed, envelope, level);
    }

    private void Calculate(float[] samples)
    {
        Array.Clear(imaginary);
        for (int i = 0; i < Size; i++) real[i] = samples[i] * window[i];
        for (int i = 1, j = 0; i < Size; i++)
        {
            var bit = Size >> 1;
            for (; (j & bit) != 0; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) (real[i], real[j]) = (real[j], real[i]);
        }
        for (int length = 2; length <= Size; length <<= 1)
        {
            var angle = -2 * Math.PI / length;
            var stepR = Math.Cos(angle);
            var stepI = Math.Sin(angle);
            var half = length / 2;
            for (int start = 0; start < Size; start += length)
            {
                double phaseR = 1, phaseI = 0;
                for (int k = 0; k < half; k++)
                {
                    var i = start + k;
                    var j = i + half;
                    var r = real[j] * phaseR - imaginary[j] * phaseI;
                    var im = real[j] * phaseI + imaginary[j] * phaseR;
                    real[j] = real[i] - r; imaginary[j] = imaginary[i] - im;
                    real[i] += r; imaginary[i] += im;
                    (phaseR, phaseI) = (phaseR * stepR - phaseI * stepI, phaseR * stepI + phaseI * stepR);
                }
            }
        }
        for (int i = 0; i < magnitudes.Length; i++)
            magnitudes[i] += Math.Sqrt(real[i] * real[i] + imaginary[i] * imaginary[i]) * (2d / Size);
    }
}
