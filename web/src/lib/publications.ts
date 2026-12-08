export interface PublicationEntry {
  id: string;
  kind: "paper" | "dataset";
  badge: string;
  title: string;
  authors: string;
  venue: string;
  doi: string;
  doiUrl: string;
  arxivUrl?: string;
  note?: string;
  bibtex: string;
}

export const PUBLICATIONS: PublicationEntry[] = [
  {
    id: "loth2026eroding",
    kind: "paper",
    badge: "ACM WWW '26",
    title:
      "Eroding the Truth-Default: A Causal Analysis of Human Susceptibility to Foundation Model Hallucinations and Disinformation in the Wild",
    authors: "Alexander Loth, Martin Kappes, Marc-Oliver Pahl",
    venue: "Companion Proceedings of the ACM Web Conference 2026 (WWW '26), pp. 1125-1132",
    doi: "10.1145/3774905.3795832",
    doiUrl: "https://doi.org/10.1145/3774905.3795832",
    arxivUrl: "https://arxiv.org/abs/2601.22871",
    bibtex: `@inproceedings{loth2026eroding,
  author    = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
  title     = {Eroding the Truth-Default: A Causal Analysis of Human Susceptibility to Foundation Model Hallucinations and Disinformation in the Wild},
  booktitle = {Companion Proceedings of the ACM Web Conference 2026},
  year      = {2026},
  month     = jun,
  publisher = {ACM},
  address   = {New York, NY, USA},
  pages     = {1125--1132},
  doi       = {10.1145/3774905.3795832},
  eprint    = {2601.22871},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CY}
}`,
  },
  {
    id: "loth2026judgegptwebsci",
    kind: "paper",
    badge: "ACM WebSci '26",
    title: "Can Humans Tell? A Dual-Axis Study of Human Perception of LLM-Generated News",
    authors: "Alexander Loth, Martin Kappes, Marc-Oliver Pahl",
    venue: "Companion Publication of the 18th ACM Web Science Conference (WebSci '26), pp. 34-39",
    doi: "10.1145/3795513.3807431",
    doiUrl: "https://doi.org/10.1145/3795513.3807431",
    arxivUrl: "https://arxiv.org/abs/2604.03755",
    bibtex: `@inproceedings{loth2026judgegptwebsci,
  author    = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
  title     = {Can Humans Tell? {A} Dual-Axis Study of Human Perception of {LLM}-Generated News},
  booktitle = {Companion Publication of the 2026 18th ACM Web Science Conference},
  year      = {2026},
  month     = may,
  publisher = {ACM},
  address   = {New York, NY, USA},
  pages     = {34--39},
  doi       = {10.1145/3795513.3807431}
}`,
  },
  {
    id: "loth2026killchaingi",
    kind: "paper",
    badge: "INFORMATIK 2026",
    title:
      "Interrupting the Chain: Human Perception of AI-Generated Disinformation Through a Kill Chain Lens",
    authors: "Alexander Loth, Martin Kappes, Marc-Oliver Pahl",
    venue: "INFORMATIK 2026: Digitale Resilienz, LNI Vol. P-384, pp. 321-330",
    doi: "10.18420/inf2026_22",
    doiUrl: "https://doi.org/10.18420/inf2026_22",
    arxivUrl: "https://arxiv.org/abs/2608.21389",
    bibtex: `@inproceedings{loth2026killchaingi,
  author    = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
  title     = {Interrupting the Chain: Human Perception of {AI}-Generated Disinformation Through a Kill Chain Lens},
  booktitle = {INFORMATIK 2026: Digitale Resilienz},
  editor    = {Dehne, Julian and Stollberg, Daniel and Tschorsch, Florian},
  series    = {Lecture Notes in Informatics (LNI)},
  volume    = {P-384},
  pages     = {321--330},
  year      = {2026},
  publisher = {Gesellschaft f{\\"u}r Informatik},
  address   = {Bonn, Germany},
  doi       = {10.18420/inf2026_22},
  issn      = {2944-7682},
  eprint    = {2608.21389},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CY}
}`,
  },
  {
    id: "loth2026symposium",
    kind: "paper",
    badge: "WebSci '26 PhD",
    title:
      "The Indistinguishability Threshold: Measuring Cognitive Vulnerabilities to AI-Generated Disinformation",
    authors: "Alexander Loth",
    venue:
      "Companion Publication of the 18th ACM Web Science Conference (WebSci '26 PhD Symposium), pp. 79-82",
    doi: "10.1145/3795513.3807421",
    doiUrl: "https://doi.org/10.1145/3795513.3807421",
    bibtex: `@inproceedings{loth2026symposium,
  author    = {Loth, Alexander},
  title     = {The Indistinguishability Threshold: Measuring Cognitive Vulnerabilities to {AI}-Generated Disinformation},
  booktitle = {Companion Publication of the 2026 18th ACM Web Science Conference},
  note      = {PhD Symposium},
  year      = {2026},
  month     = may,
  publisher = {ACM},
  address   = {New York, NY, USA},
  pages     = {79--82},
  doi       = {10.1145/3795513.3807421}
}`,
  },
  {
    id: "loth2026judgegptdata",
    kind: "dataset",
    badge: "Zenodo v1.2.1",
    title:
      "JudgeGPT Human Perception Data: Dual-Axis Judgments of AI-Generated Disinformation (v1.2.1)",
    authors: "Alexander Loth",
    venue: "Zenodo Open Research Dataset (Concept DOI: 10.5281/zenodo.18703384)",
    doi: "10.5281/zenodo.23054089",
    doiUrl: "https://doi.org/10.5281/zenodo.23054089",
    note: "Concept DOI 10.5281/zenodo.18703384 always resolves to the latest version.",
    bibtex: `@dataset{loth2026judgegptdata,
  title     = {{JudgeGPT} Human Perception Data: Dual-Axis Judgments of {AI}-Generated Disinformation},
  author    = {Loth, Alexander},
  year      = {2026},
  publisher = {Zenodo},
  doi       = {10.5281/zenodo.23054089},
  version   = {1.2.1},
  note      = {Concept DOI 10.5281/zenodo.18703384 always resolves to the latest version}
}`,
  },
];

export const ALL_PUBLICATIONS_LINKS = {
  publicationsPage: "https://alexloth.com/research/publications/",
  githubRepo: "https://github.com/aloth/JudgeGPT",
};
