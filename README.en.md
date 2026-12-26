<div align="center">

# Invoice reader

**Reads Brazilian invoices from PDFs or images, checks the data and creates the spreadsheet for the finance team.**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
[![MIT License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

[🇧🇷 Português](README.md) · 🇺🇸 English

</div>

![Reviewing an invoice: the document on the left and the filled-in fields on the right, with a warning about the item total](docs/revisao.webp)

> Demo with fictional data.

**[Open the demo](https://any.bittracos.workers.dev/demos/leitor-notas/)**

## The problem

Typing invoices by hand takes time and lets mistakes through: a total that doesn't match the items, a wrong company ID, the same invoice entered twice.

## The solution

The system reads the invoice, fills in the fields and shows how confident it is in each one. It then checks the CNPJ (Brazilian company ID), the sum, the date and duplicates. A person fixes what is needed, approves it and exports a CSV ready for Excel. Files are read in the browser and are not sent to any server.

## Technologies

- Plain **HTML, CSS and JavaScript**, with nothing to install and no build step.
- **Tesseract.js** to read images and **PDF.js** to read PDFs.
- Tests with Node.js's built-in runner.

## Results

- The full flow, from upload to CSV, demonstrated in five minutes with fictional invoices.
- **9 tests** covering the extraction rules, the validations and the CSV.

## Running it

Open `index.html` in Chrome or Edge. The image and PDF readers come from a CDN, so they need an internet connection. Offline, the sample button still works, using ready-made text.

Sample files to drag onto the page are in `exemplos/`. The interface is in Portuguese.

Tests, with Node.js installed: `node --test testes/validacoes.test.js`

## Structure

| File | Purpose |
| --- | --- |
| `index.html`, `app.js` | Upload and review |
| `historico.html`, `historico.js` | Dashboard, filters and export |
| `extrator.js` | Extraction and validation rules |
| `leitor.js` | OCR and PDF reading |
| `exportador.js` | CSV creation |
| `armazenamento.js` | Data kept in the browser |

The [Portuguese README](README.md) also has the demo script and explains how to adjust the rules, the CSV and the OCR.

## License

[MIT](LICENSE). The font has its own license, in `fontes/`.

---

Made by **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)
