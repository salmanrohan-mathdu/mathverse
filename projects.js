// YOUR LINKS: paste your full LinkedIn address between the quotes.
const SOCIAL = { linkedin: "https://www.linkedin.com/in/salman-f-rahman-b2a553458/", github: "https://github.com/salmanrohan-mathdu" };
const EMAIL = "rohansalman298@gmail.com";
const CATEGORIES = ["Pure Mathematics", "Applied Mathematics", "Optimization", "Financial Mathematics", "Programming", "Mathematical Research", "Numerical Analysis", "MATLAB", "Mathematica", "Python", "Academic Assignments"];

// ADD PROJECTS: copy one { ... } block and put a comma between blocks.
// Leave a link as "" to hide it. File paths are relative, e.g. "files/report.pdf".
const PROJECTS = [
  {
    title: "From Arithmetic to Stochastic Calculus",
    description: "A mathematical exploration connecting foundational arithmetic and calculus with the ideas and framework of stochastic calculus.",
    category: "Mathematical Research",
    tech: ["Calculus", "Differential Equations", "Probability", "Stochastic Calculus"],
    image: "images/stochastic-calculus.svg",
    links: {
      live: "",
      github: "",
      paper: "",
      pdf: "from-arithmetic-to-stochastic-calculus.pdf.pdf"
    }
  },
  {
    title: "Vectors, Matrices, Linear Transformations & Eigenvalues",
    description: "An exploration of vector spaces, matrix transformations, eigenvalues and eigenvectors, including their theoretical foundations and applications.",
    category: "Mathematical Research",
    tech: ["Linear Algebra", "Vector Spaces", "Matrix Transformations", "Eigenvalues", "Eigenvectors"],
    image: "images/vectors-eigenvalues.svg",
    links: {
      live: "",
      github: "",
      paper: "",
      pdf: "projects/vectors-matrix-transformations-eigenvalues-eigenvectors.pdf.pdf"
    }
  },
  {
    title: "The Unsolved Vault",
    description: "An interactive collection of famous open problems in mathematics, with accessible explanations, examples and challenges for curious problem-solvers.",
    category: "Mathematical Research",
    tech: ["Number Theory", "Complex Analysis", "Mathematical Research", "Conjectures"],
    image: "images/unsolved-vault.svg",
    links: { live: "#unsolved", github: "", paper: "", pdf: "" }
  },
  {
    title: "MATHVERSE",
    description: "An interactive website for exploring mathematics, with topic pages, a lab and quizzes.",
    category: "Programming",
    tech: ["React", "JavaScript", "Plotly.js", "MathJax"],
    image: "images/mathverse.svg",
    links: {
      live: "https://salmanrohan-mathdu.github.io/mathverse/",
      github: "https://github.com/salmanrohan-mathdu/mathverse",
      paper: "",
      pdf: ""
    }
  }
];

// Mathematics Moments: put image files in the gallery/ folder, then list them here.
// Filenames are case-sensitive. Separate entries with commas.
const galleryPhotos = [
  { image: "gallery/PXL_20251026_042906506~2.jpg", caption: "Department of Mathematics, University of Dhaka" },
  { image: "gallery/eecfe042-3866-430c-84d7-15b51e4f7fe0.jpg", caption: "Exploring Computational Mathematics" },
];
