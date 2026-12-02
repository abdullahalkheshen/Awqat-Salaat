using AwqatSalaat.Services.AlAdhan;

namespace AwqatSalaat.Services.Methods
{
    internal class JafariMethod : CalculationMethod, IAlAdhanMethod
    {
        public override CalculationMethodParameter Fajr { get; } = new CalculationMethodParameter(CalculationMethodParameterType.Angle, 16);
        public override CalculationMethodParameter Maghrib { get; } = new CalculationMethodParameter(CalculationMethodParameterType.Angle, 4);
        public override CalculationMethodParameter Isha { get; } = new CalculationMethodParameter(CalculationMethodParameterType.Angle, 14);

        public AlAdhanMethod AlAdhanMethod => AlAdhanMethod.Jafari;

        public JafariMethod() : base("JAFARI", "Shia Ithna-Ashari (Jafari)") { }
    }
}
