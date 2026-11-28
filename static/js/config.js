/* Add media paths here; paths are relative to index.html. Empty strings preserve placeholders.
 * PNG / JPG / SVG / WebP / GIF images are supported. PDF figures should be exported to an image.
 * Figure numbers below refer to the supplied TMLR camera-ready PDF.
 */
window.COPEDIT_CONFIG = {
  links: {
    paper: "https://arxiv.org/pdf/2602.18400",
    arxiv: "https://arxiv.org/abs/2602.18400",
    code: "https://github.com/JK-Liu7/CoPeDiT"
  },
  images: {
    teaser: "static/images/Teaser.png",
    frameworkCoPeVAE: "static/images/CoPeVAE.png",
    frameworkMDiT: "static/images/MDiT3D.png",
    qualitativeBrain: "static/images/Visual_BraTS.png",
    qualitativeIXI: "static/images/Visual_IXI.png",
    qualitativeCardiac: "static/images/Visual_UKBB.png",
    analysisAttention: "static/images/GradCAM.png",
    analysisPromptCount: "static/images/Prompt_num.png",
    analysisPromptPosition: "static/images/Prompt_pos.png"
  },
  bibtex: `@article{liu2026exploiting,
  title={Exploiting Completeness Perception with Diffusion Transformer for Unified 3D {MRI} Synthesis},
  author={Junkai Liu and Nay Aung and Theodoros N. Arvanitis and Joao A. C. Lima and Steffen E. Petersen and Le Zhang},
  journal={Transactions on Machine Learning Research},
  issn={2835-8856},
  year={2026},
}`
};
