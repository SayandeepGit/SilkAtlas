[![SilkAtlas — Spider and silkmoth protein database. 11,274 records across 1,118 species labels.](assets/silkatlas.svg)](https://sayandeepgit.github.io/SilkAtlas/)

<p align="center">
  <strong><a href="https://sayandeepgit.github.io/SilkAtlas/">Open SilkAtlas</a></strong> &nbsp; · &nbsp;
  <a href="#try-a-comparison">Try a comparison</a> &nbsp; · &nbsp;
  <a href="#search-the-catalogue">Search the catalogue</a> &nbsp; · &nbsp;
  <a href="#data-and-citations">Data and citations</a>
</p>

SilkAtlas lets you search silk proteins by species or sequence, compare amino acid composition, and download the records behind a result. You can also paste your own sequence for analysis. Everything runs in your browser.

## Try a comparison

**Which of two major ampullate spidroin 1 (MaSp1) records has a higher proportion of glycine?**

1. Open [SilkAtlas](https://sayandeepgit.github.io/SilkAtlas/) and select **Nephila pilipes** below the search bar.
2. Choose **MaSp1** from **All protein types** to narrow 190 records to 16.
3. Tick **Entry 934** and **Entry 1029**, then select **Compare**.

| *Nephila pilipes* | Domain | Length | Glycine |
| :--- | :--- | ---: | ---: |
| **Entry 934** | C-terminal | 527 aa | **40.23%** |
| Entry 1029 | C-terminal | 474 aa | 38.82% |

Entry 934 has **1.41 percentage points** more glycine. Both percentages describe the recorded fragments. The full-length proteins may have different compositions.

## Search the catalogue

| To find | Use | Matches |
| :--- | :--- | ---: |
| Silk proteins from the domestic silkworm | Search `Bombyx mori` | 6 |
| Major ampullate spidroin 1 | Set **All protein types** to `MaSp1` | 1,204 |
| Sequences containing a six-residue repeat | Enter `GAGAGS` in **More filters → Sequence motif** | 1,351 |

Use the **Sequence motif** filter for a match within the amino acid sequence. The main search bar also checks names, identifiers and other record details.

- **Inspect a record** by selecting its protein code. View the complete recorded sequence, composition chart, origin and citation.
- **Refine a search** by family, domain, length range or the minimum percentage of a chosen amino acid.
- **Download** selected records or all matches as FASTA for sequence analysis or CSV for sequences and metadata.

## Analyze your own sequence

Open **Sequence analysis** and paste one plain-text or FASTA sequence using the 20 standard amino acid codes. Try this short example with the motif `GAGAGS`.

```fasta
>example_silk_repeat
GAGAGSGAGAGSAAAA
```

You should see **16 residues**, **2 motif matches** and a **longest alanine run of 4**. The tool counts overlapping matches and processes your sequence locally in the browser.

## Data and citations

| Collection | Records | Origin as recorded |
| :--- | ---: | :--- |
| Spider | 11,155 | Transcriptome-derived computational annotations |
| Silkmoth | 119 | 8 experimental and 111 computational predictions |

The 1,118 distinct species labels include provisional identifications. Some records cover only a terminal domain. Check the domain, origin and accession or entry number before using a sequence in a study.

**Citing a sequence** · Open the record and use the reference under **Citation**. Include the accession or entry number so readers can identify the sequence you analyzed.

The spider collection draws on Arakawa *et al.* (2022), [1000 spider silkomes: Linking sequences to silk physical properties](https://doi.org/10.1126/sciadv.abo6043), *Science Advances*, 8(41), eabo6043.

<details>
<summary><strong>Run SilkAtlas locally</strong></summary>

Clone the repository and serve it with Python 3.

```bash
git clone https://github.com/SayandeepGit/SilkAtlas.git
cd SilkAtlas
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in a browser with gzip DecompressionStream support. The page loads the compressed catalogue from `catalog.bin` over HTTP.

</details>
