// Competition results, newest first. `rank` and `teams` also draw the small chart of each row.

const HUB = 'https://github.com/Kkubuck/AI-Competitions/tree/main';

export const competitions = [
  { year: 2026, rank: 298, teams: 7275, name: 'Enveda CASMI 2026', about: 'Molecular structures from mass spectra', host: 'Kaggle', award: 'Silver Medal',
    url: 'https://www.kaggle.com/competitions/enveda-CASMI26-molecule-id-mass-spectra/leaderboard' },
  { year: 2026, rank: 1, teams: 9, name: 'Personal Item Detection Challenge', about: 'Human–object association from daily-life videos', host: 'ACCV 2026 PVI Workshop', award: 'First Place',
    url: `${HUB}/Codabench/2026-accv-pvi-personal-item-detection` },
  { year: 2026, rank: 1, teams: 4, name: 'Instance 3D Capture Challenge', about: '3D surfaces from smartphone videos', host: 'ACCV 2026 PVI Workshop', award: 'First Place',
    url: `${HUB}/Codabench/2026-accv-pvi-instance-3d-capture` },
  { year: 2026, rank: 40, teams: 468, name: 'AI Technology Competition for Port Problem Solving', about: 'Vessel entity matching in port records', host: 'DACON',
    url: 'https://dacon.io/competitions/official/236771/leaderboard' },
  { year: 2026, rank: 209, teams: 6299, name: 'RSNA Knee Abnormality Detection', about: 'Multimodal knee MRI', host: 'Kaggle', award: 'Silver Medal',
    url: 'https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/leaderboard' },
  { year: 2026, rank: 9, teams: 231, name: 'Synthetic Microstructure-Based Material Property Prediction', about: 'Hardness from microstructure images', host: 'DAKER',
    url: 'https://daker.ai/public/hackathons/synthetic-microstructure-property-prediction-ai?section=leaderboard' },
  { year: 2026, rank: 2, teams: 81, name: 'National Park Satellite Monitoring AI Challenge', about: 'Landslide detection in satellite images', host: 'AI Factory', award: 'Top Excellence Award',
    url: `${HUB}/AIFactory/2026-knps-landslide` },
  { year: 2024, rank: 1, teams: 141, name: '6th AI SPARK Challenge', about: 'Wildfire segmentation in satellite images', host: 'AI Factory', award: 'Grand Prize',
    url: 'https://aifactory.space/ko/competitions/2723' },
  { year: 2023, rank: 5, teams: 542, name: 'Fake or Real', about: 'Detection of generated images', host: 'AI Connect',
    url: 'https://www.venturesquare.net/882249' },
  { year: 2023, rank: 17, teams: 227, name: 'SW-Centered University Joint AI Competition', about: 'Building segmentation in satellite images', host: 'DACON', award: 'Special Prize',
    url: 'https://dacon.io/competitions/official/236092/leaderboard' },
  { year: 2022, rank: 8, teams: 77, name: 'SW-Centered University Joint AI Competition, finals', about: 'Korean text recognition', host: 'DACON', award: 'Encouragement Prize',
    url: 'https://dacon.io/competitions/official/235970/leaderboard' },
  { year: 2022, rank: 1, teams: 192, name: 'SW-Centered University Joint AI Competition, preliminaries', about: 'Trait prediction on tabular data', host: 'DACON',
    url: `${HUB}/DACON/2022-sw-university-preliminary` },
];
