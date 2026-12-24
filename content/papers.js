// Selected papers, shown large. `plate` names the interactive figure (site/plates.mjs).
// Marks after a name: '†' equal contribution, '*' corresponding author.

const ME = 'Jisang Lee';

export const papers = [
  {
    id: 'ids-sam',
    plate: 'find',
    title: 'Uncertainty-Guided Structural Routing and Consensus-Aware Re-Ranking for Open-Vocabulary Camouflaged Object Segmentation',
    authors: [`${ME}†`, 'SeoYeon Oh†', 'Cheoneum Park*', 'Haneol Jang*'],
    venue: 'ACCV 2026',
    venueFull: 'Asian Conference on Computer Vision, Osaka',
    text: 'Segments a camouflaged object and names its class from an open vocabulary. IDS-SAM locates the object with instruction prompts and a structural prior, and CADER settles near ties between candidate classes.',
    facts: [
      ['Class-aware IoU', '0.635', 'COCUS 0.568'],
      ['Top-1 accuracy', '85.1%', 'COCUS 74.6%'],
    ],
    links: [
      { text: 'Paper', url: 'https://openaccess.thecvf.com/content/ACCV2026/html/Lee_Uncertainty-Guided_Structural_Routing_and_Consensus-Aware_Re-Ranking_for_Open-Vocabulary_Camouflaged_Object_ACCV_2026_paper.html' },
      { text: 'Code', url: 'https://github.com/Kkubuck/IDS-SAM' },
    ],
    bibtex: `@inproceedings{lee2026ovcos,
  title     = {Uncertainty-Guided Structural Routing and Consensus-Aware Re-Ranking for Open-Vocabulary Camouflaged Object Segmentation},
  author    = {Lee, Jisang and Oh, SeoYeon and Park, Cheoneum and Jang, Haneol},
  booktitle = {Proceedings of the Asian Conference on Computer Vision (ACCV)},
  month     = {December},
  year      = {2026},
  pages     = {4854--4870}
}`,
  },
  {
    id: 'sarr-net',
    plate: 'layers',
    title: 'SARR-Net: Sensor-Aware Relation Routing for Multispectral Camouflaged Object Detection',
    authors: [ME, 'Cheoneum Park*', 'Haneol Jang*'],
    venue: 'IEEE TMM 2026',
    venueFull: 'IEEE Transactions on Multimedia, vol. 28',
    text: 'Segments camouflaged objects in aligned eight-band images. Contrasts between wavelengths are kept as separate sensor relations and routed to the spatial decisions that form the mask.',
    facts: [
      ['Adaptive F-measure', '0.799', 'PRNet 0.737'],
      ['Parameters', '18.4M', 'PRNet 23.8M'],
    ],
    links: [
      { text: 'Paper', url: 'https://ieeexplore.ieee.org/document/11804714' },
      { text: 'Code', url: 'https://github.com/Kkubuck/SARR-Net' },
    ],
    bibtex: `@article{lee2026sarrnet,
  title   = {{SARR-Net}: Sensor-Aware Relation Routing for Multispectral Camouflaged Object Detection},
  author  = {Lee, Jisang and Park, Cheoneum and Jang, Haneol},
  journal = {IEEE Transactions on Multimedia},
  volume  = {28},
  pages   = {19278--19289},
  year    = {2026},
  doi     = {10.1109/TMM.2026.3755543}
}`,
  },
  {
    id: 'hfgf-dinov3',
    plate: 'phase',
    title: 'HFGF-DINOv3: High-Frequency Guided Fusion and Phase-Aware Loss for Camouflaged Object Detection',
    authors: [ME, 'Hyoungwon Seo', 'Eunkyung Kim*', 'Haneol Jang*'],
    venue: 'Pattern Recognition 2027',
    venueFull: 'Elsevier, vol. 183, part B',
    text: 'Adapts DINOv3 to camouflaged object detection. A high-frequency guided neck rebuilds boundary detail, and a phase-aware loss aligns edges during training without extra cost at inference.',
    facts: [
      ['S-measure on CAMO', '0.920', 'FOCUS 0.912'],
      ['MAE on CAMO', '0.021', 'FOCUS 0.025'],
    ],
    links: [
      { text: 'Paper', url: 'https://doi.org/10.1016/j.patcog.2026.115066' },
      { text: 'Code', url: 'https://github.com/Kkubuck/HFGF-DINOv3' },
    ],
    bibtex: `@article{lee2027hfgfdinov3,
  title   = {{HFGF-DINOv3}: High-Frequency Guided Fusion and phase-aware loss for camouflaged object detection},
  author  = {Lee, Jisang and Seo, Hyoungwon and Kim, Eunkyung and Jang, Haneol},
  journal = {Pattern Recognition},
  volume  = {183},
  pages   = {115066},
  year    = {2027},
  doi     = {10.1016/j.patcog.2026.115066}
}`,
  },
  {
    id: 'parcels',
    plate: 'parcels',
    title: 'Parcel-Based Crop Type Classification in UAV Imagery with SAM for Smallholder Farms',
    authors: [ME, 'Hojin Kim', 'Jamyoung Koo', 'Hyunguk Choi', 'Doyoung Jeong*'],
    venue: 'KJRS 2024',
    venueFull: 'Korean Journal of Remote Sensing, vol. 40, no. 5-1',
    text: 'Classifies crops field by field. SAM corrects the parcel borders of the national farm map in each UAV image, and every parcel receives one crop class.',
    facts: [
      ['Mean IoU', '71.8%', 'Pixel-wise 66.7%'],
    ],
    links: [{ text: 'Paper', url: 'https://doi.org/10.7780/kjrs.2024.40.5.1.7' }],
    bibtex: `@article{lee2024parcel,
  title   = {Parcel-Based Crop Type Classification in {UAV} Imagery with {SAM} for Smallholder Farms},
  author  = {Lee, Jisang and Kim, Hojin and Koo, Jamyoung and Choi, Hyunguk and Jeong, Doyoung},
  journal = {Korean Journal of Remote Sensing},
  volume  = {40},
  number  = {5-1},
  pages   = {495--506},
  year    = {2024},
  doi     = {10.7780/kjrs.2024.40.5.1.7}
}`,
  },
];
