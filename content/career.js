// Experience, education, awards, teaching, service and skills.
// `from` and `to` are 'YYYY.MM'; leave `to` out for something that is still going on.

export const experience = [
  { from: '2025.03', role: 'M.S. researcher', place: 'AIM Lab, Hanbat National University', text: 'Segmentation and detection with SAM, DINOv3 and vision–language models' },
  { from: '2025.01', to: '2025.10', role: 'Collaborative research', place: 'DataMaker', text: 'Open-vocabulary zero-shot detection of military vehicles' },
  { from: '2024.07', to: '2024.09', role: 'Research intern', place: 'SI Analytics', text: 'SAM-based parcel segmentation for UAV imagery' },
  { from: '2024.01', to: '2024.12', role: 'Capstone design', place: 'SkyPixel', text: 'Despeckling, generative augmentation and segmentation of SAR images' },
  { from: '2023.01', to: '2023.07', role: 'Collaborative research', place: 'Chungnam National University Hospital', text: 'X-ray diagnosis of neonatal respiratory distress syndrome' },
  { from: '2022.05', to: '2025.02', role: 'Undergraduate researcher', place: 'AIM Lab, Hanbat National University', text: 'Digital forensics and SAR imagery' },
];

export const education = [
  { period: '2025.03 – present', title: 'M.S. in Computer Engineering', text: 'Hanbat National University, advised by Prof. Haneol Jang' },
  { period: '2019.03 – 2025.02', title: 'B.S. in Computer Engineering', text: 'Hanbat National University' },
];

export const awards = [
  { period: '2024', title: 'Gold Prize', text: 'Capstone Design Exhibition, Hanbat National University' },
  { period: '2022–2024', title: 'Computer Engineering Portfolio Prize, three times', text: 'Hanbat National University' },
  { period: '2022–2023', title: 'Best Paper Award, three times', text: 'Korean Digital Forensics Society' },
  { period: '2022', title: 'Special Prize, President of Hanbat National University', text: '14th Creative Design Online Competition' },
];

export const teaching = [
  { period: '2026', title: 'Computer Vision, graduate', text: 'Teaching assistant, spring and fall' },
  { period: '2025', title: 'Computer Vision, 4th year', text: 'Teaching assistant, fall' },
  { period: '2024–2025', title: 'Artificial Intelligence and Applications, 3rd year', text: 'Teaching assistant, spring' },
  { period: '2023', title: 'Data Structure, 2nd year', text: 'Teaching assistant, spring' },
  { period: '2023', title: 'Hanbat AI Intensive Course', text: 'Teaching assistant, January' },
];

export const service = [
  { period: '2026', title: 'Reviewer', text: 'IEEE Transactions on Multimedia' },
];

export const skills = [
  { period: 'Languages', title: 'Python, C, C++, Java' },
  { period: 'Libraries', title: 'PyTorch, Transformers, timm, Detectron2, OpenCV, NumPy, pandas, scikit-learn' },
];

export const certificates = [
  {
    period: '2023', title: 'Deep Learning Specialization', text: 'Coursera, five courses',
    links: [
      ['1', 'https://www.coursera.org/account/accomplishments/certificate/CFD2R4LJKXBK', 'Neural Networks and Deep Learning'],
      ['2', 'https://www.coursera.org/account/accomplishments/certificate/KFCLEVVDX7FN', 'Improving Deep Neural Networks'],
      ['3', 'https://www.coursera.org/account/accomplishments/certificate/89UL68M3VAVJ', 'Structuring Machine Learning Projects'],
      ['4', 'https://www.coursera.org/account/accomplishments/certificate/KK5YLKL6UFNL', 'Convolutional Neural Networks'],
      ['5', 'https://www.coursera.org/account/accomplishments/certificate/PNBUVCG5J8D9', 'Sequence Models'],
    ],
  },
  { period: '2023', title: 'LivDet 2023', text: 'Fingerprint Liveness Detection Competition, challenge 1' },
];
