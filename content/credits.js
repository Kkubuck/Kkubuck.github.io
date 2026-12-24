// Sources of the pictures, printed small at the end of the page.

const CC = (kind) => ({ url: `https://creativecommons.org/licenses/${kind.toLowerCase()}/4.0/`, label: `CC ${kind} 4.0` });

export const credits = [
  { text: 'Camouflaged animals from OVCamo by Pang et al., shown in grayscale,', ...CC('BY-NC-SA') },
  { text: 'SARR-Net figure © 2026 IEEE, with images from the MCOD dataset,', ...CC('BY-NC-ND') },
  { text: 'Phase images from the article in Pattern Recognition, ©', url: 'https://doi.org/10.1016/j.patcog.2026.115066', label: 'Elsevier' },
  { text: 'UAV image from the article in KJRS,', ...CC('BY-NC') },
  { text: 'SAR image from SpaceNet 6 by SpaceNet Partners,', ...CC('BY-SA') },
  { text: 'Figurines reconstructed from the Instance 3D Capture dataset by Di Wu, Hanna Wang and Shu Kong, resampled to surfels,', ...CC('BY-NC') },
];
