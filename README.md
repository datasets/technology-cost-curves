Historical cost, price and performance-related series for 66 technologies, drawn from the author data for J. Doyne Farmer and François Lafond's *How predictable is technological progress?* (2016). The archive contains 1,256 observations spanning 1929–2013, with different coverage for each technology. It is research data, not a current price feed or forecast.

## What stands out

The transistor series falls to about one hundred-millionth of its 1968 level by 2005. The photovoltaic series falls about 96%, from roughly $23 per peak watt in 1980 to $0.82 in 2013, measured in 2013 US dollars.

## Data and method

- [Observations CSV](https://datahub.io/core/technology-cost-curves/_r/-/data/observations.csv): one row per observed year and technology, with the original unit, group code, value and an index where that technology's first observation equals 100.
- [Technology summary CSV](https://datahub.io/core/technology-cost-curves/_r/-/data/technologies.csv): first and last observed years and values, observation count, endpoint ratio and percentage change for each series.

The original file has three header rows: technology names, units and group codes. Its 85 annual rows cover 1929–2013; some omit trailing empty fields. We restore those trailing blanks, then reshape the nonblank cells into observations. Blank cells are omitted, not converted to zero. No missing years are filled and no interpolation is used in the data. Chart lines connect available observations.

`index_first_year_100 = 100 × source_value / first observed source_value`. The summary reports `last_to_first_ratio = last_value / first_value` and `change_percent = 100 × (last_to_first_ratio − 1)`. Source values retain their original decimal or scientific notation; derived values use ordinary floating-point arithmetic without display rounding in the CSVs.

**The units are heterogeneous.** Currency denominations and base years differ, and not every series is a monetary cost: the source labels Automotive (US) as `Gallons/Mile` and Milk (US) as `Heads/Mil.lbs`. We preserve these labels exactly, including incomplete or questionable units. We have not verified or corrected every upstream unit, converted currencies, applied a new inflation adjustment or rescaled the source numbers. An index removes the unit from the displayed ratio; it does not make the underlying measures economically equivalent.

Starting and ending years differ. The indexed chart begins transistor observations in 1968, photovoltaics in 1980, hard disk drives in 1988 and DNA sequencing in 2001. Their endpoint changes are not a common-period ranking. Group codes 1–6 are retained as supplied, without assigning inferred category names.

This file contains no cumulative-production series. It cannot by itself estimate a Wright's-law learning rate, and the package adds no forecasts or causal claims about why values changed.

## Source and licence

Source: [François Lafond's research page](https://francoislafond.info/research/), which links the [author CSV, HPITPdata.csv](https://www.dropbox.com/s/4v0jvrdgm4dz4lp/HPITPdata.csv?dl=1), retrieved December 10, 2026. Cite J. Doyne Farmer and François Lafond, “How predictable is technological progress?”, *Research Policy* 45(3), 647–665 (2016), [publisher record](https://www.sciencedirect.com/science/article/pii/S0048733315001699).

This structured compilation is provided under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent DataHub holds rights in its contributions. The original CSV carries no separate licence statement. The paper's published version has a CC BY 4.0 licence record; that is evidence about the article, not an explicit licence grant for the separately hosted CSV. We retain the source attribution and document this distinction rather than describing the CSV as explicitly CC-licensed. Source and licence evidence are retained in the repository's provenance record.

This is a **frozen snapshot** dated December 10, 2026. Its latest observations are from 2013; it is not updated automatically. Raw bytes, checksums, provenance and build scripts are retained in the [GitHub repository](https://github.com/datasets/technology-cost-curves).

## Reproduce

Use Node.js 22.18 or newer:

```sh
npm ci
node build.ts
npm test
```

The offline build reads the archived CSV using the pinned `csv-parse` dependency, verifies both the archive manifest and a separately fixed snapshot checksum, checks the three headers, row widths, years, unique keys, positive numeric values, observation counts and literal source anchors, then writes both CSVs deterministically.

`node fetch.ts` reuses the archive. `node fetch.ts --refresh` explicitly downloads again, but does not update the independently pinned build checksum. A new snapshot requires review of source terms, units, coverage, anchors, provenance and frozen metadata before publication.
