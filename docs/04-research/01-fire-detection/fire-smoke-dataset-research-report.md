# Fire & Smoke Detection Dataset Research Report

**Graduation Project:** AI-Powered Industrial Safety & Surveillance
System\
**Related GitHub issue:** #98 --- Fire/Smoke Dataset Leakage Audit,
Hard-Negative Video Pack & Eval Harness\
**Prepared:** 26 December 2026\
**Purpose:** Identify candidate public datasets for image-based
fire/smoke detection, video evaluation, and industrial hard-negative
testing.

------------------------------------------------------------------------

## 1. Executive Summary

The project uses existing industrial CCTV/IP camera feeds to detect fire
and smoke. A useful dataset strategy must support two different tasks:

1.  **Object detection:** train and validate a model using images with
    bounding-box annotations.
2.  **Video evaluation:** test temporal detection, alarm timing, and
    false alarms on independent video footage.

The recommended approach is to combine image datasets with video
datasets, while keeping training, validation, and final test sources
separate. A dedicated industrial hard-negative collection is also
required to test confusing scenes such as welding sparks, steam, dust,
orange warning lights, glare, and reflections.

**Initial shortlist:**

-   **Image datasets:** D-Fire, FASDD/FASDD_CV, and DFS.
-   **Video datasets:** FIRESENSE, KMU, MIVIA, VisiFire, and Furg Fire.
-   **Hard-negative footage:** selected industrial videos from
    appropriately licensed sources, supplemented by relevant negative
    clips in research datasets.

This report is a research shortlist, not a claim that the datasets have
already been downloaded, inspected, or passed a leakage audit. Counts
and formats below are reported dataset-level descriptions and must be
confirmed against the exact version downloaded.

------------------------------------------------------------------------

## 2. Project Requirements

The dataset collection should support the following project
capabilities:

-   Detect **Fire** and **Smoke** in images and video.
-   Locate fire/smoke objects using bounding boxes where annotations are
    available.
-   Evaluate performance on indoor and outdoor CCTV-like scenes.
-   Measure false positives caused by visually confusing objects or
    conditions.
-   Evaluate detection over time, including time to first alarm.
-   Prevent data leakage between training, validation, and test splits.
-   Preserve dataset source, license, version, and checksum information.

### 2.1 Canonical class mapping

The GitHub issue specifies this canonical mapping:

    Canonical class ID Class name
  -------------------- ------------
                     0 Fire
                     1 Smoke

Each source dataset must be inspected before conversion. Never assume
that class ID `0` means Fire in every dataset. Preserve the original
labels and document every conversion.

For datasets containing additional labels such as `Other`,
`NeitherFireNorSmoke`, or `FireAndSmoke`, define and document an
explicit mapping policy. Do not silently convert an unrelated class into
Fire or Smoke.

------------------------------------------------------------------------

## 3. Candidate Image Datasets

Image datasets are primarily intended for object-detection training,
validation, and image-level evaluation.

### 3.1 D-Fire

**Proposed role:** Core fire/smoke image dataset.

-   Public fire and smoke image dataset.
-   Commonly reported to contain more than 21,000 images.
-   Provides YOLO-style object-detection annotations.
-   Includes negative images without fire or smoke.
-   Contains images from different sources, including surveillance-like
    scenes.

**Why it may help**

D-Fire is a practical starting point because it provides
object-detection labels and negative examples. It can support initial
pipeline development, class mapping, annotation validation, and dataset
leakage analysis.

**Risks and checks**

-   Confirm the exact dataset release and image count after download.
-   Inspect the dataset configuration and label files to verify native
    class IDs.
-   Check for duplicate and near-duplicate images.
-   Group images by original source or video where possible.
-   Do not automatically trust the original split; audit it for source
    overlap.

**Candidate source:** https://github.com/（verify the official D-Fire
repository before downloading）

### 3.2 FASDD / FASDD_CV

**Proposed role:** Generalization and additional image
training/evaluation data.

-   Large-scale flame and smoke detection dataset.
-   Published descriptions report more than 120,000 images for the
    broader collection.
-   FASDD_CV is a computer-vision subset; one reported version contains
    95,314 images.
-   Dataset descriptions include categories such as Fire, Smoke,
    FireAndSmoke, and NeitherFireNorSmoke.
-   Multiple annotation formats have been associated with dataset
    releases.

**Why it may help**

FASDD can provide visual diversity across scenes, camera conditions,
image sizes, and lighting. A carefully selected 3,000--5,000 image slice
may support the generalization analysis requested in Issue #98.

**Risks and checks**

-   Confirm whether the selected download is the full FASDD collection
    or FASDD_CV.
-   Confirm the exact version, image count, license, and annotation
    format.
-   Map additional categories carefully to the project's canonical
    classes.
-   Audit for duplicate images and source overlap with other datasets.
-   Do not use the same source groups in both training and final
    testing.

**Candidate sources:** - Science Data Bank:
https://doi.org/10.57760/sciencedb.j00104.00103 - Verify the dataset
authors' official repository and publication before use.

### 3.3 DFS Fire and Smoke Dataset

**Proposed role:** Additional image evaluation and confusing-object
analysis.

-   Reported size: approximately 9,462 images.
-   Reported categories include Fire, Smoke, and Other.
-   Pascal VOC annotations are reported.

**Why it may help**

The `Other` category may help analyze objects that resemble fire or
smoke. It can support false-positive research if the annotation
definition is understood and the samples are appropriate.

**Risks and checks**

-   Confirm the dataset release and actual image count.
-   Inspect the VOC XML annotation definitions.
-   Decide whether `Other` is retained as an evaluation-only category or
    used as a negative image/object according to a documented protocol.
-   Convert VOC annotations only after validating bounding-box
    coordinates and class names.
-   Check licensing and redistribution conditions.

**Candidate source:** Find and verify the official DFS dataset
repository/publication before downloading.

------------------------------------------------------------------------

## 4. Candidate Video Datasets

Video datasets are needed to evaluate temporal behavior, event
detection, and false alarms. A video-level label does not automatically
provide frame-level bounding boxes or event timestamps.

### 4.1 FIRESENSE

**Proposed role:** Core fire/smoke video evaluation.

Reported dataset description:

-   49 videos.
-   Flame subset: 11 positive and 16 negative videos.
-   Smoke subset: 13 positive and 9 negative videos.
-   Approximately 820 MB has been reported for a dataset package.
-   A CC BY 4.0 license has been reported for the cited Zenodo record;
    verify the exact record and files before use.

**Why it may help**

FIRESENSE provides positive and negative video scenarios and can be used
to develop the video evaluation pipeline.

**Risks and checks**

-   Confirm the exact Zenodo record, version, and license.
-   Inspect video duration, resolution, frame rate, and codec.
-   Determine whether labels are video-level, frame-level, or
    event-level.
-   Annotate event onset and offset timestamps if they are not supplied.
-   Do not assume all negative footage is industrial hard-negative
    footage.

**Candidate source:** Search Zenodo for the official FIRESENSE
fire/smoke dataset record and verify the record before download.

### 4.2 KMU Fire and Smoke Dataset

**Proposed role:** Difficult negative and confusing-object video
evaluation.

Published descriptions report a collection of 38 videos, including
flame, smoke, smoke/flame-like moving objects, and wildfire smoke
scenarios. One reported breakdown includes 10 videos of smoke/flame-like
moving objects.

**Why it may help**

The smoke/flame-like moving-object examples may be useful for examining
false alarms and model confusion.

**Risks and checks**

-   Confirm the exact video count and categories on the official dataset
    page.
-   Inspect actual clip duration and content.
-   Verify whether the confusing-object clips are industrial.
-   Do not count footage toward the industrial hard-negative duration
    requirement unless it genuinely meets that definition.

**Candidate source:** https://cvpr.kmu.ac.kr/Dataset/Dataset.htm

### 4.3 MIVIA Fire and Smoke

**Proposed role:** Additional video evaluation, particularly smoke and
negative-scene testing.

Published descriptions report:

-   Fire collection: 31 videos, including positive and negative
    examples.
-   Smoke collection: 149 videos, with approximately 15 minutes per
    video reported in some descriptions.

**Why it may help**

MIVIA can add video diversity and challenging negative scenes. It may be
particularly useful for studying smoke false positives.

**Risks and checks**

-   Verify the exact collection, release, and duration.
-   Inspect each clip; not all negative videos are industrial hard
    negatives.
-   Determine whether event timestamps and frame-level annotations are
    available.
-   Avoid counting the same or overlapping footage more than once.

**Candidate sources:** - Search for the official MIVIA Fire Detection
dataset page. - Search for the official MIVIA Smoke Detection dataset
page. - Confirm licensing and access terms from the source pages.

### 4.4 VisiFire / Bilkent Fire-Smoke Videos

**Proposed role:** Additional independent video scenarios.

A VisiFire sample collection is reported as 32 clips, including 13 fire
and 19 smoke clips. Other literature describes a broader Bilkent video
collection with a different clip count.

**Why it may help**

It can provide additional video scenarios for evaluation, but the exact
collection and release must be identified.

**Risks and checks**

-   Do not assume differently named Bilkent/VisiFire collections are
    identical.
-   Verify the exact number of clips and their labels.
-   Check video duration and licensing.
-   Do not treat a video-level class label as frame-level ground truth.

**Candidate source:**
https://kilyos.ee.bilkent.edu.tr/\~signal/VisiFire/

### 4.5 Furg Fire Dataset

**Proposed role:** Temporal flame detection and video annotation
experiments.

Reported description:

-   23 annotated videos.
-   XML-based annotations have been reported.
-   Designed for video-based fire detection research.

**Why it may help**

It may be useful for testing frame-by-frame flame localization and
tracking detection behavior across video frames.

**Risks and checks**

-   Confirm the repository and exact release.
-   Inspect annotation schema and video/annotation pairing.
-   It is primarily flame-focused and should not be treated as a
    complete smoke benchmark.
-   Check maintenance status and license.

**Candidate source:** Search GitHub for the original Furg Fire dataset
repository and verify its authorship.

------------------------------------------------------------------------

## 5. Industrial Hard-Negative Collection

A hard negative is a scene that does not contain the target event but
looks sufficiently similar to fire or smoke to confuse a detector.

Issue #98 requires at least 60 minutes of industrial hard-negative
footage. This should be treated as a separately curated test collection,
not as an arbitrary collection of negative videos.

### 5.1 Proposed categories and duration targets

  ------------------------------------------------------------------------
  Category                           Target duration Example confusion
  --------------------- ---------------------------- ---------------------
  Welding sparks                          15 minutes Bright sparks
                                                     resemble flames

  Steam                                   10 minutes Steam resembles smoke

  Dust                                    10 minutes Dust clouds resemble
                                                     smoke

  Orange warning lights                   10 minutes Orange illumination
                                                     resembles fire

  Warehouse                               10 minutes Bright reflections
  glare/reflections                                  resemble flames

  Other industrial                         5 minutes Haze, grinding,
  confounders                                        changing illumination

  **Total**                           **60 minutes** 
  ------------------------------------------------------------------------

These are proposed collection targets, not verified available durations.

### 5.2 Potential footage sources

Potential sources include:

-   KMU confusing-object videos.
-   MIVIA negative videos.
-   Public industrial footage repositories.
-   Pexels video search: https://www.pexels.com/search/videos/welding/
-   Pixabay video search: https://pixabay.com/videos/search/steam/
-   Internet Archive: https://archive.org/details/movies

These are discovery sources, not pre-verified dataset packages. Check
the license for every individual asset. Public availability does not
automatically permit redistribution or research use.

### 5.3 Hard-negative metadata

For every video, record:

  Field                 Description
  --------------------- --------------------------------------
  `video_id`            Stable unique identifier
  `source_name`         Dataset or source
  `source_url`          Original source page or download URL
  `license`             Exact license or access terms
  `duration_seconds`    Verified duration
  `width`, `height`     Video dimensions
  `fps`                 Frame rate
  `category`            Welding, steam, dust, glare, etc.
  `camera_id`           Camera/source identity, if known
  `annotation_status`   Unreviewed, reviewed, annotated
  `sha256`              File checksum
  `split`               Test-only or other approved split

------------------------------------------------------------------------

## 6. Dataset Comparison and Recommended Roles

The following is a qualitative planning assessment, not a measured
benchmark result.

  --------------------------------------------------------------------------------------
  Dataset        Image detection        Video          Hard-negative      Proposed
                                        evaluation     value              priority
  -------------- ---------------------- -------------- ------------------ --------------
  D-Fire         High                   Limited        Useful negative    Essential
                                                       images             

  FASDD_CV       High                   No             Useful negative    Essential
                                                       categories         

  DFS            High                   No             Useful `Other`     Recommended
                                                       category           

  FIRESENSE      No/limited             High           Positive and       Essential
                                                       negative clips     

  KMU            No/limited             High           Confusing-object   Recommended
                                                       clips              

  MIVIA          No/limited             High           Negative-scene     Recommended
                                                       evaluation         

  VisiFire       No/limited             Useful         Depends on clips   Recommended

  Furg Fire      Annotation-dependent   Useful         Limited            Optional
  --------------------------------------------------------------------------------------

------------------------------------------------------------------------

## 7. Recommended Dataset Pipeline

Keep image training data and independent video evaluation data logically
separate.

``` text
Image datasets
  D-Fire + FASDD_CV + DFS
             |
             v
Dataset inspection and harmonization
  - Verify annotations
  - Canonical class mapping
  - Duplicate / near-duplicate audit
  - Group by original source
             |
             v
Leakage-aware image splitting
  - Train
  - Validation
  - Generalization evaluation
             |
             v
Fire / Smoke object detector
             |
             v
Independent video evaluation
  - FIRESENSE
  - KMU
  - MIVIA
  - VisiFire
  - Furg Fire
  - Industrial hard negatives
             |
             v
Evaluation report
  - Precision / Recall / F1
  - mAP@50 and mAP@50:95
  - Small-object Recall
  - Time to First Alarm (TTFA)
  - False Alarms per Camera per Hour (FA/cam/hr)
```

### Important evaluation rule

Do not randomly split individual frames from the same source video
across training and test sets. Split by source video, camera, or
original recording group whenever possible. Near-duplicate images from
different dataset releases must also be considered during leakage
auditing.

------------------------------------------------------------------------

## 8. Proposed Storage Structure

Store raw datasets in approved external storage (for example, the team's
Google Drive) and keep code, manifests, and lightweight reports in
GitHub.

``` text
fire-smoke-datasets/
|
+-- image-datasets/
|   +-- d-fire/
|   +-- fasdd-cv/
|   +-- dfs/
|
+-- video-datasets/
|   +-- firesense/
|   +-- kmu/
|   +-- mivia/
|   +-- visifire/
|   +-- furg-fire/
|
+-- industrial-hard-negatives/
|   +-- welding/
|   +-- steam/
|   +-- dust/
|   +-- orange-lights/
|   +-- glare/
|   +-- other/
|
+-- manifests/
    +-- datasets.yaml
    +-- video-test-suite.yaml
    +-- d-fire-split-manifest.csv
```

### GitHub policy

Do not commit raw videos, raw image datasets, or model weights to the
repository. Commit only permitted code, documentation, manifests,
checksums, and lightweight evaluation artifacts. Confirm that manifests
do not expose private or restricted download links.

------------------------------------------------------------------------

## 9. Data Quality, Leakage, and License Checks

Before a dataset is accepted, perform the following checks:

1.  **Source verification:** identify the original author, publication,
    repository, and release.
2.  **License verification:** record the license and any non-commercial,
    attribution, or redistribution restrictions.
3.  **Integrity:** calculate SHA-256 checksums for downloaded files.
4.  **Annotation validation:** verify class names, IDs, coordinate
    conventions, and bounding-box validity.
5.  **Duplicate detection:** use exact hashes and near-duplicate methods
    such as pHash and dHash.
6.  **Source grouping:** identify frames from the same video, camera, or
    recording session.
7.  **Split audit:** prevent source-level overlap between training,
    validation, and test.
8.  **Video inspection:** verify duration, resolution, FPS, codec, and
    event labels.
9.  **Negative review:** manually inspect hard-negative clips to confirm
    that they do not contain the target event.
10. **Documentation:** record every exclusion, conversion, and split
    decision.

A dataset should not be called leakage-free merely because its filenames
differ. Source identity and visual similarity must be considered.

------------------------------------------------------------------------

## 10. Recommended Collection Plan

### Phase 1 --- Establish the core collection

1.  Download and inspect D-Fire.
2.  Obtain the selected FASDD_CV release.
3.  Obtain FIRESENSE.
4.  Record licenses, versions, counts, and checksums.
5.  Inspect annotations and source metadata.

**Deliverable:** initial `datasets.yaml` and a dataset inventory.

### Phase 2 --- Add diversity and difficult negatives

1.  Inspect DFS.
2.  Inspect KMU.
3.  Inspect MIVIA Fire and Smoke.
4.  Inspect VisiFire and Furg Fire if their sources and licenses are
    suitable.
5.  Identify footage suitable for industrial hard-negative categories.

**Deliverable:** expanded inventory and preliminary
`video-test-suite.yaml`.

### Phase 3 --- Audit and freeze evaluation data

1.  Normalize annotation formats and class IDs.
2.  Run duplicate and near-duplicate checks.
3.  Group data by original source.
4.  Create leakage-aware splits.
5.  Verify at least 60 minutes of eligible industrial hard-negative
    footage.
6.  Freeze the final test manifest and record checksums.

**Deliverable:** `d-fire-split-manifest.csv`, video test manifest, and
audit report.

------------------------------------------------------------------------

## 11. Acceptance Checklist for GitHub Issue #98

-   [ ] D-Fire source, version, license, and native class mapping
    verified.
-   [ ] FASDD_CV source, version, license, and annotation format
    verified.
-   [ ] Stratified 3,000--5,000 image generalization slice prepared, as
    required by the issue.
-   [ ] Canonical class mapping verified: `0=fire`, `1=smoke`.
-   [ ] Duplicate and near-duplicate audit executed.
-   [ ] Source/video-level leakage audit executed.
-   [ ] Final split manifest generated.
-   [ ] FIRESENSE video suite inspected and documented.
-   [ ] Visifire or other approved video sources inspected.
-   [ ] At least 60 minutes of eligible industrial hard-negative footage
    curated and verified.
-   [ ] Event timestamps and confounder tags recorded where required.
-   [ ] Metrics and image/video evaluation scripts tested.
-   [ ] No raw datasets, videos, or model weights committed to GitHub.
-   [ ] Dataset protocol and results documented.

------------------------------------------------------------------------

## 12. Final Recommendation

For the first implementation milestone, prioritize:

1.  **D-Fire** --- get the image pipeline and annotation inspection
    working.
2.  **FASDD_CV** --- create the required generalization slice.
3.  **FIRESENSE** --- get the video evaluation pipeline working.
4.  **KMU and MIVIA** --- investigate confusing negative scenes.
5.  **Industrial footage** --- curate and verify the 60-minute
    hard-negative requirement.

Do not spend time downloading every candidate dataset before inspecting
the first three. A smaller, well-documented, leakage-aware collection is
more valuable than a large collection with unknown provenance and
inconsistent labels.

**Final status:** These are candidate datasets for the graduation
project. Their exact versions, current download availability, license
terms, counts, annotation formats, and suitability must be verified from
the original sources before they are included in the final benchmark.

------------------------------------------------------------------------

## 13. Source Discovery Links

The following links are starting points for locating the original
dataset records. Confirm that each destination is the original author or
official host before downloading.

-   D-Fire: search the original D-Fire dataset repository on GitHub.
-   FASDD: https://doi.org/10.57760/sciencedb.j00104.00103
-   FIRESENSE: search Zenodo for the official FIRESENSE fire/smoke
    dataset record.
-   KMU: https://cvpr.kmu.ac.kr/Dataset/Dataset.htm
-   VisiFire: https://kilyos.ee.bilkent.edu.tr/\~signal/VisiFire/
-   MIVIA: search for the official MIVIA Fire Detection and Smoke
    Detection dataset pages.
-   Furg Fire: search GitHub for the original Furg Fire dataset
    repository.
-   Pexels welding videos: https://www.pexels.com/search/videos/welding/
-   Pixabay steam videos: https://pixabay.com/videos/search/steam/
-   Internet Archive video collection:
    https://archive.org/details/movies

**Prepared for:** AI-Powered Industrial Safety & Surveillance System\
**Related task:** GitHub Issue #98 --- Fire/Smoke Dataset Leakage Audit,
Hard-Negative Video Pack & Eval Harness
