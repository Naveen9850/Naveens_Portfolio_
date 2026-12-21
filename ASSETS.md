# Asset sources and usage

## Original 3D

`assets/blender/signal-core.blend` is the editable Signal Core sculpture. It was created in a dedicated local Blender session using Blender MCP and the procedural mesh code in `assets/blender/make_sculpture.py`. The artist lighting is procedural. The website uses locally bundled Drei light forms and a Meshopt GLB, with the local Blender Cycles still as a fallback. No third-party models or HDRIs are included.

## Supplied materials

For the Follow the Query opening, `assets/blender/make_query_threshold.py` models the blackened pewter threshold with violet ceramic inlays and satin edge caps. Its Meshopt GLB and responsive Blender fallback stills live in `public/media/follow-the-query/`. The opening reuses the approved portrait WebP.

The Contact miniature and type platforms were modeled and animated in Blender against the approved portrait and outfit reference. See `assets/blender/contact-miniature.blend` and `assets/blender/make_contact_film.py`. The locally served studio light map is Greg Zaal's [Studio Small 03](https://polyhaven.com/a/studio_small_03), CC0, resized to 512×256.

The portrait and the legal research, Evently and PlantX screenshots are the owner's supplied assets. Published WebP derivatives are selected from the supplied images, with cropping around the legal project's desktop browser chrome. The résumé derivative removes the phone number from PDF content, normalizes the Plasmid wording, and aligns the PlantX statement with the confirmed classifier. Private source materials remain in `references/`.

| Asset | Source and treatment |
|---|---|
| `public/media/naveen.webp` | Supplied portrait, WebP compression. |
| `public/media/law-*.webp` | Supplied Multi-Agent RAG screenshots, browser chrome trimmed. The document analysis view masks the file identifier and legal case details. |
| `public/media/evently-*.webp` | Approved Evently screenshots, local WebP derivatives. |
| `public/media/plantx-*.webp` | Supplied PlantX introduction and detection views. |
| `public/media/signal-core.webp` | Blender Cycles render of the original sculpture. |
| `public/media/og.webp` | Original title treatment over the Blender render. |
| `public/naveen-mustipalli-resume.pdf` | Redacted derivative of the supplied résumé. |

## AI-generated conceptual illustrations

The three illustrations were generated with the built-in ImageGen tool, then downsampled and compressed as local WebP files. They are labeled on the site and depict creative concepts, not working interfaces or verified client infrastructure.

### KVolt — `public/media/kvolt.webp`

> Photorealistic editorial architecture photograph for a premium EV charging case study, panoramic landscape 16:9. A small futuristic but plausible EV charging pavilion with two graphite chargers and one understated silver electric car at blue hour, elegant cantilever canopy, dark basalt concrete, measured amber linear lights, smooth asphalt reflecting a recent light rain, hills in the far background, wide cinematic 35mm composition. Architecture magazine realism, muted navy and copper, dramatic but clear subject. Absolutely no text, logos, sign graphics, people, futurist sci-fi glow, no collage.

### Payments — `public/media/payments.webp`

> Premium editorial conceptual still life for a software engineering case study about reliable payment webhooks. Wide landscape 16:9, sculptural polished silver stacked rectangular plates with subtle milled circuitry and a single clear glass insert, a thin gold inlaid path passing through precision joints, close dramatic angled product photograph, midnight violet-black studio setting, controlled lavender and warm reflections, quiet technically credible atmosphere. No text, UI, icons, words, currency symbols or branding. Photorealistic materials.

### LLM Fine-Tuning — `public/media/llm.webp`

> Premium editorial conceptual still life for a case study about adapting and quantizing a language model. Wide landscape 16:9, an elegant sequence of suspended blackened titanium and translucent smoked-glass perforated sheets getting progressively denser around a small prismatic silver core, dark photographic studio, muted cobalt and pale violet edge light, crisp microscopic detail, cinematic engineering photography. No text, logos, data shown on screens, human figures or gratuitous neon.

Geist, Instrument Serif and IBM Plex Mono are installed through Fontsource under the SIL Open Font License. Lucide icons use the ISC license. The monogram and technical diagrams were drawn for this portfolio.
