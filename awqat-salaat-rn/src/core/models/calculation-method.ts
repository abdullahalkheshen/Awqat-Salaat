export enum CalculationMethodParameterType {
  Angle = 'angle',
  FixedMinutes = 'fixedMinutes',
}

export interface CalculationMethodParameter {
  type: CalculationMethodParameterType;
  value: number;
}

export interface CalculationMethodDef {
  id: string;
  name: string;
  fajr: CalculationMethodParameter;
  maghrib: CalculationMethodParameter;
  isha: CalculationMethodParameter;
}

const angle = (value: number): CalculationMethodParameter => ({
  type: CalculationMethodParameterType.Angle,
  value,
});

const fixedMinutes = (value: number): CalculationMethodParameter => ({
  type: CalculationMethodParameterType.FixedMinutes,
  value,
});

const DEFAULT_MAGHRIB = angle(0);

export const CALCULATION_METHODS: CalculationMethodDef[] = [
  {
    id: 'ALGERIA',
    name: 'Algerian Ministry of Religious Affairs',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17),
  },
  {
    id: 'DUBAI',
    name: 'Dubai (GIAE)',
    fajr: angle(18.2),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18.2),
  },
  {
    id: 'EGYPT',
    name: 'Egyptian General Authority of Survey',
    fajr: angle(19.5),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17.5),
  },
  {
    id: 'FRANCE',
    name: 'Union of Islamic Organisations of France',
    fajr: angle(12),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(12),
  },
  {
    id: 'GERMANY',
    name: 'Diyanet İşleri Başkanlığı (Germany)',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(16.5),
  },
  {
    id: 'GULF',
    name: 'Gulf Region (Umm Al-Qura + 90min Isha)',
    fajr: angle(19.5),
    maghrib: DEFAULT_MAGHRIB,
    isha: fixedMinutes(90),
  },
  {
    id: 'ISNA',
    name: 'Islamic Society of North America (ISNA)',
    fajr: angle(15),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(15),
  },
  {
    id: 'JAFARI',
    name: 'Shia Ithna Ashari (Jafari)',
    fajr: angle(16),
    maghrib: angle(4),
    isha: angle(14),
  },
  {
    id: 'JAKIM',
    name: 'Jabatan Kemajuan Islam Malaysia (JAKIM)',
    fajr: angle(20),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18),
  },
  {
    id: 'JORDAN',
    name: 'Ministry of Awqaf, Jordan',
    fajr: angle(18),
    maghrib: fixedMinutes(5),
    isha: angle(18),
  },
  {
    id: 'KARACHI',
    name: 'University of Islamic Sciences, Karachi',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18),
  },
  {
    id: 'KEMENAG',
    name: 'Kementerian Agama (Indonesia)',
    fajr: angle(20),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18),
  },
  {
    id: 'KUWAIT',
    name: 'Kuwait',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17.5),
  },
  {
    id: 'MAKKAH',
    name: 'Umm Al-Qura University, Makkah',
    fajr: angle(18.5),
    maghrib: DEFAULT_MAGHRIB,
    isha: fixedMinutes(90),
  },
  {
    id: 'MOROCCO',
    name: 'Ministry of Habous and Islamic Affairs, Morocco',
    fajr: angle(19),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17),
  },
  {
    id: 'MWL',
    name: 'Muslim World League',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17),
  },
  {
    id: 'PORTUGAL',
    name: 'Comunidade Islâmica de Lisboa',
    fajr: angle(18),
    maghrib: fixedMinutes(3),
    isha: fixedMinutes(77),
  },
  {
    id: 'QATAR',
    name: 'Qatar',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: fixedMinutes(90),
  },
  {
    id: 'RUSSIA',
    name: 'Spiritual Administration of Muslims of Russia',
    fajr: angle(16),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(15),
  },
  {
    id: 'SINGAPORE',
    name: 'Majlis Ugama Islam Singapura (MUIS)',
    fajr: angle(20),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18),
  },
  {
    id: 'TUNISIA',
    name: 'Ministry of Religious Affairs, Tunisia',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(18),
  },
  {
    id: 'TURKEY',
    name: 'Diyanet İşleri Başkanlığı (Turkey)',
    fajr: angle(18),
    maghrib: DEFAULT_MAGHRIB,
    isha: angle(17),
  },
].sort((a, b) => a.name.localeCompare(b.name));

export function getMethodById(id: string): CalculationMethodDef | undefined {
  return CALCULATION_METHODS.find(m => m.id === id);
}
