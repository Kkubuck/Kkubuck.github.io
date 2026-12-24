// Projects, shown as a grid. `plate` names the interactive figure (site/plates.mjs).

const HUB = 'https://github.com/Kkubuck/AI-Competitions/tree/main';

export const projects = [
  {
    id: 'instance-3d-capture',
    plate: 'figurine',
    title: 'Instance 3D Capture Challenge',
    meta: 'PVI Workshop, ACCV 2026',
    result: '1st of 4',
    text: 'Colored 3D surfaces of figurines from hand-held smartphone videos. Surfels learn only from pixels that the hands leave visible, and frames that lose tracking are registered against the trained surfels.',
    links: [
      { text: 'Method', url: `${HUB}/Codabench/2026-accv-pvi-instance-3d-capture` },
      { text: 'Leaderboard', url: 'https://www.codabench.org/competitions/18335/#/results-tab' },
    ],
  },
  {
    id: 'personal-item-detection',
    plate: 'table',
    title: 'Personal Item Detection Challenge',
    meta: 'PVI Workshop, ACCV 2026',
    result: '1st of 9',
    text: 'Finds the personal item of a named person in photos of a cluttered room. Hands, objects and photos are placed in one 3D space, and ownership follows from who handled what in unlabeled daily-life videos.',
    links: [
      { text: 'Method', url: `${HUB}/Codabench/2026-accv-pvi-personal-item-detection` },
      { text: 'Leaderboard', url: 'https://www.codabench.org/competitions/18336/#/results-tab' },
    ],
  },
  {
    id: 'sar',
    plate: 'radar',
    title: 'SAR to optical translation',
    meta: 'SkyPixel capstone design, 2024',
    result: 'Gold Prize',
    text: 'A generative model turns speckled SAR images into optical ones, so that a segmentation model trained on optical images can outline the buildings.',
    links: [
      { text: 'Repository', url: 'https://github.com/HBNU-SWUNIV/come-capstone24-skypixel' },
      { text: 'Paper', url: 'https://doi.org/10.5909/JBE.2025.30.3.480' },
    ],
  },
  {
    id: 'forensics',
    plate: 'ridges',
    title: 'Digital forensics',
    meta: 'AIM Lab, 2022–2025',
    result: '3 Best Paper Awards',
    text: 'Lightweight detectors for forged fingerprints and generated images, built on median filters and frequency transforms, and text recognition for document leak investigation.',
    links: [
      { text: 'Fingerprints', url: 'https://doi.org/10.22798/KDFS.2023.17.3.80' },
      { text: 'Generated images', url: 'https://doi.org/10.5626/JOK.2025.52.4.350' },
    ],
  },
];
