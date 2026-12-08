# <img src="docs/assets/logo.svg" alt="" width="34" align="absmiddle"> JudgeGPT: An Empirical Platform for Evaluating News Authenticity in the Age of AI

[![ACM WWW '26](https://img.shields.io/badge/ACM%20WWW%20'26-10.1145%2F3774905.3795832-0085CA.svg)](https://doi.org/10.1145/3774905.3795832)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.18703384.svg)](https://doi.org/10.5281/zenodo.18703384)
[![Launch JudgeGPT 2.0](https://img.shields.io/badge/Launch-JudgeGPT%202.0-brightgreen.svg)](https://judgegpt.alexloth.com/)
[![CI](https://github.com/aloth/JudgeGPT/actions/workflows/ci.yml/badge.svg)](https://github.com/aloth/JudgeGPT/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

<p align="center">
  <img src="docs/assets/preview-v2.png" alt="JudgeGPT 2.0 - Live Next.js evaluation interface" width="760">
</p>

> **If JudgeGPT is useful for your research, please [cite the papers](#citation) and star the repository.** GitHub's "Cite this repository" button in the sidebar gives the reference in APA and BibTeX.

## Can you tell AI-generated news from real journalism?

**539 people have tried. 2,546 judgments later, the answer is: it is harder than you think.**

JudgeGPT is a live, crowdsourced experiment that puts human perception to the test. You read a news fragment, rate it on two axes, and immediately find out whether a human or a machine wrote it - and which model. **[Project overview](https://aloth.github.io/JudgeGPT/)**

### 👉 [**Take the challenge - test your detection skills on JudgeGPT 2.0**](https://judgegpt.alexloth.com/)

*Takes 2 minutes. No signup. Every response feeds an openly archived research dataset linked to controlled generation parameters. Looking for the frozen 2026 study build? See [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit) / [`v1.3.3`](https://github.com/aloth/JudgeGPT/releases/tag/v1.3.3) (`judgegpt.streamlit.app` redirects directly to JudgeGPT 2.0).*

| | |
|:---|:---|
| **Participants** | 539 |
| **Dual-axis judgments** | 2,546 |
| **Stimulus configurations** | 10 models, 6 providers, 4 languages |
| **Languages** | English, German, French, Spanish |

## JudgeGPT 2.0

JudgeGPT 2.0 moves the live public platform (`web/`) to **Next.js 15** (React 19, TypeScript, Tailwind CSS v4) while keeping the shared MongoDB schema and scientific evaluation instrument intact:

- **Live platform & academic entry point:** Deployed at **[judgegpt.alexloth.com](https://judgegpt.alexloth.com)** and linked from the academic landing page **[aloth.github.io/JudgeGPT](https://aloth.github.io/JudgeGPT/)**.
- **Daily Quiz & gamification:** Deterministic daily 5-fragment quizzes across 4 languages (EN/DE/FR/ES), streak counters, accuracy badges, post-response reveals, and URL-encoded challenge links.
- **Dynamic `/api/og` share cards:** Server-rendered Open Graph preview cards for sharing scores and challenge links on social platforms.
- **Verified Creative Commons public-display compliance:** Publicly displayed human-written fragments are filtered to verified open-license sources (`PublicDisplayAllowed: true`) carrying explicit Creative Commons license metadata, source links, and creator attribution. For web app support or content takedown requests, contact **[support@alexloth.com](mailto:support@alexloth.com)**.
- **Portable container deployment:** Ships with a multi-stage standalone `web/Dockerfile` suitable for local Docker runs or Azure Container Apps.
- **2026 paper reproducibility (`v1-streamlit`):** The original Streamlit study instrument used for all 2026 papers is frozen on branch [`v1-streamlit`](https://github.com/aloth/JudgeGPT/tree/v1-streamlit) (and tag [`v1.3.3`](https://github.com/aloth/JudgeGPT/releases/tag/v1.3.3)), and [`judgegpt.streamlit.app`](https://judgegpt.streamlit.app/) stays pinned to `v1-streamlit` so published paper links remain reproducible.

## The Research Mandate: Why JudgeGPT Exists

Generative AI has initiated a technological arms race between the creation of hyper-realistic synthetic media and the development of tools to detect it. While much research focuses on automated detection, a critical gap exists in understanding **human perception**: How do people judge the authenticity of content when the lines between human- and machine-generated text are increasingly blurred?

As identified in our foundational survey, *"Blessing or Curse? A Survey on the Impact of Generative AI on Fake News"* ([arXiv:2404.03021](https://arxiv.org/abs/2404.03021)), there is a pressing need for empirical data to understand how these technologies influence public trust and information integrity. Our follow-up research extends this work in two directions:

- *"Industrialized Deception: The Collateral Effects of LLM-Generated Misinformation on Digital Ecosystems"* (WWW '26 Companion, [doi:10.1145/3774905.3795471](https://doi.org/10.1145/3774905.3795471)) examines the systemic effects of LLM-generated misinformation on digital platforms, trust networks, and information ecosystems.
- *"Eroding the Truth-Default: A Causal Analysis of Human Susceptibility to Foundation Model Hallucinations and Disinformation in the Wild"* (WWW '26 Companion, [doi:10.1145/3774905.3795832](https://doi.org/10.1145/3774905.3795832)) reports the human perception findings from stimuli generated by this framework.

JudgeGPT is not merely a survey; it is a **live research platform** designed to systematically collect and analyze human judgments on news authenticity at scale.

## Research Pipeline

JudgeGPT operates as the second stage of a two-part experimental apparatus:

```
┌─────────────────────────────────────────────────────────────────┐
│                    Research Pipeline                            │
│                                                                 │
│  ┌─────────────┐    ┌──────────┐    ┌─────────────┐             │
│  │  RogueGPT   │───▶│ MongoDB  │───▶│  JudgeGPT   │             │
│  │  Stimulus   │    │ Fragment │    │  Human      │             │
│  │  Generation │    │ Store    │    │  Evaluation │             │
│  └─────────────┘    └──────────┘    └──────┬──────┘             │
│                                            │                    │
│                                     ┌──────▼──────┐             │
│                                     │  Analysis   │             │
│                                     │  Pipeline   │             │
│                                     └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

1. **Controlled Stimulus Generation ([RogueGPT](https://github.com/aloth/RogueGPT)):** Fragments are produced with explicit control over model, style, language, format, and seed phrase. All generation parameters are persisted alongside the content. The released corpus spans **10 models** across 6 providers, 4 languages, 3 formats, and 5 journalistic styles per language. RogueGPT's model registry is broader than any single snapshot; the figures here describe the corpus itself.

2. **Data Storage (MongoDB):** Each fragment, along with its full provenance metadata, is stored in a shared MongoDB database, enabling reproducible filtering by any experimental variable.

3. **Human Evaluation (JudgeGPT):** Participants assess fragments on continuous dual-axis scales (source attribution and authenticity), producing quantitative perception data linked to generation parameters.

4. **Analysis:** The combined dataset supports investigations into model-specific detectability, cross-linguistic perception differences, and the role of individual differences in judgment accuracy.

## Platform Features

### Core Survey Instrument

Participants evaluate news fragments along three dimensions:
- **Source Attribution** (Human vs. Machine Generated) on a 7-point scale
- **Veracity Assessment** (Legitimate vs. Fake News) on a 7-point scale
- **Topic Familiarity** (self-reported domain knowledge) on a 7-point scale

Each response is timestamped and linked to the participant's demographic profile, enabling multi-factor analysis of perception accuracy.

### Post-Response Reveal

After each submission, participants receive immediate feedback revealing:
- **Ground truth:** Whether the fragment was human- or machine-generated
- **Model identity:** The specific LLM that produced the content (e.g., "GPT-5.2 (OpenAI)")
- **Accuracy feedback:** Whether the participant's assessment was correct
- **Streak tracking:** Consecutive correct answers to sustain engagement

This feedback loop serves both educational and research purposes: it functions as an "inoculation" mechanism (as described in the misinformation literature) while maintaining participant motivation for longer sessions, thereby increasing data volume and quality.

### Shareable Score Card

Every 5 responses, participants receive a visual score card summarizing their performance:

```
🔍 JudgeGPT - Can You Spot AI Fakes?

🤖 AI Detection:  🟩🟩🟩🟩🟩🟩🟩🟩⬜⬜ 80%
📰 Fake News:     🟩🟩🟩🟩🟩🟩⬜⬜⬜⬜ 60%
📊 10 fragments evaluated

Can you beat my score? 👇
```

Participants can share results via **X (Twitter), LinkedIn, WhatsApp, and Email** with a single click. Each share includes a challenge link (see below), creating a viral recruitment mechanism for the study.

### Challenge Mode

Participants can challenge others to evaluate the **exact same set of fragments** via a URL-encoded challenge link. The link encodes fragment IDs and the challenger's score, enabling:

- **Direct comparison:** "Someone scored 85% - can you beat them?"
- **Reproducible evaluation:** Both participants see identical stimuli, enabling controlled pairwise comparisons
- **Organic recruitment:** Each challenge link is a self-contained invitation to participate in the study

Challenge links require no additional database infrastructure; fragment identifiers are Base64url-encoded directly in the URL.

### Gamification & Engagement

| Feature | Research Purpose |
|:---|:---|
| **Accuracy badges** (≥70%) | Reward sustained engagement; increase session length |
| **Streak counter** | Maintain attention quality through intrinsic motivation |
| **5-response milestone cards** | Create natural sharing moments; drive organic recruitment |
| **Challenge mode** | Enable pairwise comparison data; viral participant acquisition |

These mechanisms are not incidental: longer sessions and higher participant counts directly improve the statistical power of the resulting dataset.

## Getting Involved

| **Audience** | **Primary Goal** | **Action** |
|:---|:---|:---|
| **General Public** | Test your ability to spot AI-generated news and contribute to our dataset. | **[Launch JudgeGPT 2.0](https://judgegpt.alexloth.com/)** / **[Legacy 2026 Study (v1)](https://judgegpt.streamlit.app/)** |
| **Researchers** | Understand, cite, or collaborate on this research. | **[Read the Paper](https://arxiv.org/abs/2404.03021)** / **[Contact Us](mailto:alexander.loth@stud.fra-uas.de)** / **[Citation](#citation)** |
| **Web Support / Takedown** | Report web app issues or request content removal. | **[support@alexloth.com](mailto:support@alexloth.com)** |
| **Developers** | Contribute code, fix bugs, or suggest features. | **[Fork the Repo](https://github.com/aloth/JudgeGPT/fork)** / **[Open an Issue](https://github.com/aloth/JudgeGPT/issues)** |
| **Educators** | Use JudgeGPT in courses on media literacy or AI ethics. | Share challenge links with students for in-class exercises |

## 📢 Expert Survey

Are you an expert in AI, policy, or journalism? We are conducting a follow-up study to gather expert perspectives on AI-driven disinformation risks and mitigation strategies:

**[Expert Survey (15 min)](https://forms.gle/EUdbkEtZpEuPbVVz5)**

All responses are treated confidentially and reported in anonymized, aggregated form.

## Technical Architecture

### System Components

| Component | Technology | Purpose |
|:---|:---|:---|
| **Web Platform (2.0)** | Next.js 15, React 19, TypeScript (`web/`) | Primary public evaluation app, Daily Quiz, `/api/og` share cards |
| **Legacy Study App (v1)** | Streamlit / Python (`app.py`, branch `v1-streamlit`) | Frozen 2026 paper reproduction instrument |
| **Database** | MongoDB Atlas | Fragment storage, participant data, response collection |
| **Stimulus Engine** | [RogueGPT](https://github.com/aloth/RogueGPT) | Controlled fragment generation and open-license RSS ingestion (Web Studio, CLI, MCP) |

### Local Installation

#### JudgeGPT 2.0 (Next.js 15, recommended)

```bash
git clone https://github.com/aloth/JudgeGPT.git
cd JudgeGPT/web
npm ci
# Set MONGODB_URI in web/.env.local
npm run dev
```

Or build and run with Docker (also used for Azure Container Apps deployment):

```bash
docker build -t judgegpt-web ./web
docker run -p 3000:3000 -e MONGODB_URI="mongodb+srv://..." judgegpt-web
```

#### Legacy Streamlit App (`v1-streamlit` / `v1.3.3` reproduction)

```bash
git clone https://github.com/aloth/JudgeGPT.git
cd JudgeGPT
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Configure MongoDB credentials in `.streamlit/secrets.toml`:

```toml
[mongo]
connection = "mongodb+srv://user:pass@cluster.mongodb.net/..."
```

Run the legacy application:

```bash
streamlit run app.py
```

### URL Parameters

| Parameter | Example | Description |
|:---|:---|:---|
| `language` | `?language=de` | Override language (en, de, fr, es) |
| `min_age` / `max_age` | `?min_age=18&max_age=30` | Filter participant age range |
| `challenge` | `?challenge=eyJmIjpb...` | Load specific fragments in challenge mode |
| `msg` | `?msg=0` | Control announcement banner (0=hide) |

## Data Analysis

The [`data_analysis/`](data_analysis/) directory contains tools for exporting and processing collected data:

- **Data Export:** Participants, results, and fragments to CSV and JSON
- **Automated Processing:** Timestamped exports with summary reports
- **Research Ready:** Designed for independent use by collaborating researchers

See the [data_analysis README](data_analysis/README.md) for detailed usage instructions.

## Dataset

Two complementary datasets are available on Zenodo under restricted access for academic research:

- **JudgeGPT Human Perception Data** - 539 participants, 2,546 dual-axis judgments, plus the full RogueGPT stimulus corpus: [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.18703384.svg)](https://doi.org/10.5281/zenodo.18703384)
- **RogueGPT Stimulus Corpus** - the underlying controlled-generation fragments: [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.18703137.svg)](https://doi.org/10.5281/zenodo.18703137)

### Citing a version

The concept DOIs above always resolve to the latest version. Cite a version DOI when your analysis has to be reproducible.

| Dataset | Current version | Version DOI | Contents | Snapshot |
|---|---|---|---|---|
| JudgeGPT | 1.2.1 | [`10.5281/zenodo.23054089`](https://doi.org/10.5281/zenodo.23054089) | 539 participants, 2,546 judgments | 11 Mar 2026 |
| RogueGPT | 1.2.1 | [`10.5281/zenodo.23053786`](https://doi.org/10.5281/zenodo.23053786) | 3,278 fragments | 23 Mar 2026 |

> **Two properties matter for reuse.** The stimulus pool is 98 percent machine-authored, so pooled origin accuracy must not be read against a 50 percent coin-flip baseline; the majority-class baseline is 98 percent. And 117 participants aged 16 to 18 stem from a single school-class recruitment event, so they are a cluster rather than independent draws. Both are documented in the codebook.

To request access, please provide a brief description of your intended use. All data are shared under terms that require ethical review and prohibit redistribution.

The stimulus corpus is not covered by a single licence, because part of it is not the depositor's to license. The 2,638 machine-generated fragments and all accompanying documentation are released under CC BY 4.0. The 640 human-sourced fragments are excerpts of third-party news material and carry no such grant. Every record states its provenance, so the machine-generated subset can be separated from the rest.

## Roadmap

- **Multimodal stimuli:** Image and video fragments for deepfake perception research
- **Cross-model expansion:** Systematic coverage of new model releases via RogueGPT's CLI and MCP interfaces
- **Content verification layer:** Integration with fact-checking services for "inoculation" experiments
- **Classroom mode:** Session codes with live leaderboards for educational deployment
- **Embeddable widget:** Single-fragment iframe for blogs, news articles, and lecture slides
- **Production deployment:** Azure-hosted infrastructure for long-term scalability

## Citation

If you use JudgeGPT or its underlying research in your work, please cite:

```bibtex
@inproceedings{loth2026collateraleffects,
    author    = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
    title     = {Industrialized Deception: The Collateral Effects of
                 {LLM}-Generated Misinformation on Digital Ecosystems},
    booktitle = {Companion Proceedings of the ACM Web Conference 2026
                 (WWW '26 Companion)},
    year      = {2026},
    month     = jun,
    publisher = {ACM},
    address   = {New York, NY, USA},
    location  = {Dubai, United Arab Emirates},
    doi       = {10.1145/3774905.3795471},
    pages     = {295--302},
    url       = {https://arxiv.org/abs/2601.21963}
}

@inproceedings{loth2026eroding,
    author    = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
    title     = {Eroding the Truth-Default: {A} Causal Analysis of Human
                 Susceptibility to Foundation Model Hallucinations and
                 Disinformation in the Wild},
    booktitle = {Companion Proceedings of the ACM Web Conference 2026
                 (WWW '26 Companion)},
    year      = {2026},
    month     = jun,
    publisher = {ACM},
    address   = {New York, NY, USA},
    location  = {Dubai, United Arab Emirates},
    doi       = {10.1145/3774905.3795832},
    pages     = {1125--1132},
    url       = {https://arxiv.org/abs/2601.22871}
}

@misc{loth2024blessing,
    author        = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
    title         = {Blessing or Curse? {A} Survey on the Impact of Generative {AI}
                     on Fake News},
    year          = {2024},
    doi           = {10.48550/arXiv.2404.03021},
    eprint        = {2404.03021},
    archivePrefix = {arXiv},
    primaryClass  = {cs.CL}
}

@inproceedings{loth2026killchaingi,
    author        = {Loth, Alexander and Kappes, Martin and Pahl, Marc-Oliver},
    title         = {Interrupting the Chain: Human Perception of {AI}-Generated
                     Disinformation Through a Kill Chain Lens},
    booktitle     = {INFORMATIK 2026, Lecture Notes in Informatics (LNI)},
    year          = {2026},
    publisher     = {Gesellschaft f{\"u}r Informatik},
    address       = {Bonn, Germany},
    eprint        = {2608.21389},
    archivePrefix = {arXiv},
    primaryClass  = {cs.CY}
}
```

### Related Publications

JudgeGPT is part of a broader research program on human perception of AI-generated news:

- **Can Humans Tell? A Dual-Axis Study of Human Perception of LLM-Generated News** (WebSci Companion '26). Reports the dual-axis perception findings collected via JudgeGPT. [doi:10.1145/3795513.3807431](https://doi.org/10.1145/3795513.3807431)
- **The Indistinguishability Threshold: Measuring Cognitive Vulnerabilities to AI-Generated Disinformation** (WebSci Companion '26, PhD Symposium). [doi:10.1145/3795513.3807421](https://doi.org/10.1145/3795513.3807421)
- **Eroding the Truth-Default: A Causal Analysis of Human Susceptibility to Foundation Model Hallucinations and Disinformation in the Wild** (WWW '26 Companion). Causal analysis of the perception data collected here. [doi:10.1145/3774905.3795832](https://doi.org/10.1145/3774905.3795832)
- **Industrialized Deception: The Collateral Effects of LLM-Generated Misinformation on Digital Ecosystems** (WWW '26 Companion). [doi:10.1145/3774905.3795471](https://doi.org/10.1145/3774905.3795471)
- **Interrupting the Chain: Human Perception of AI-Generated Disinformation Through a Kill Chain Lens** (INFORMATIK 2026, LNI). Organizes the perception findings along a cognitive attack lifecycle. [arXiv:2608.21389](https://arxiv.org/abs/2608.21389)
- **Blessing or Curse? A Survey on the Impact of Generative AI on Fake News** (2024). The survey this research program builds on. [arXiv:2404.03021](https://arxiv.org/abs/2404.03021)

## Related Projects

| Project | Description |
|:---|:---|
| [RogueGPT](https://github.com/aloth/RogueGPT) | Controlled stimulus generator for AI news authenticity research |
| [CRED-1](https://github.com/aloth/cred-1) | Open multi-signal domain credibility dataset (2,673 domains) |
| [verification-crisis](https://github.com/aloth/verification-crisis) | Expert survey on GenAI disinformation threats (WWW 2026) |
| [Origin Lens](https://github.com/aloth/origin-lens) | iOS app for C2PA content credentials and EXIF verification |
| [provenance-linkage](https://github.com/aloth/provenance-linkage) | Reproducibility bundle for a benchmark audit of AI-text detection; its analytical-set script consumes JudgeGPT data |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -m 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Open a Pull Request

For substantial changes, please open an issue first.

## License

This project is licensed under the GNU General Public License v3.0. See [LICENSE](LICENSE) for details. Project name and brand assets: [All Rights Reserved](docs/assets/LICENSE.md).

## Acknowledgments

This research is supported by Frankfurt University of Applied Sciences and IMT Atlantique. We thank the open-source communities behind Streamlit, MongoDB, and the broader AI research ecosystem for the infrastructure that makes this work possible.

## Disclaimer

JudgeGPT is an independent research project. The use of "GPT" in the project name follows *pars pro toto* convention, referring to the broader class of generative pre-trained transformer models. This project is not affiliated with or endorsed by OpenAI. All research adheres to established ethical guidelines for AI safety research.
