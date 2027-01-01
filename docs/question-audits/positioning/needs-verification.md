# Positioning audit — source verification queue

**Pinned commit:** `0e5eb47623d47ce7e3bad9e06e92d43943714a29`  
**Status:** Open evidence queue. Do not integrate unverified answer changes.

## How to use this queue

- `coverage.json` records all 2,064 bank questions with stable IDs, paths, source status and chapter-constrained candidate PDF pages. Candidate pages are retrieval hints, not verified citations.
- 953 prioritized items have `source_review_pending: true`. This includes 862 items classified NEEDS_SOURCE_VERIFICATION and proposals without sufficient corroboration, source-sensitive concepts and other flagged items. The remaining 1,987 items without a targeted direct atlas check (whether or not marked pending) also need independent substantive source verification. No item should be assumed fully certified just because its test-bank key matches.
- A `direct_page_check_for_targeted_claim` confirms a specific source claim only. Review the proposed wording and *all distractors* before approval.
- Original and proposed questions in revisions are review suggestions; do not change a student's records, IDs, or revisions until approved.

## Missing course material / unresolved protocol context

| Needed evidence | Why |
|---|---|
| Actual RAD106 syllabus, projection list, lecture/lab handouts and professor-specific rules | Confirm classroom coverage, especially spine/head, contrast procedures and trauma; cannot reliably infer it from registry relevance. |
| Fall RAD105 actual lab handouts / practical rubric and course treatment of technical variants | Confirm preferred SID/IR choices, femur rotation, Y-view CR/position methods, accepted angles and exact course-specific criteria. Existing repository notes provide classification evidence but not every laboratory technique. |
| ARRT 2027 official specification and current course projection mapping | Needed to review questionable supplemental/ARRT-only flags; not supplied as a scratch source in this audit. Preserve existing flags until confirmed. |
| Institution and current clinical protocol for invasive or safety-related items | Contrast agents/reactions, enema, antisepsis, equipment SSD/grid, shielding and mobile/OR safety rules cannot be universally established from historical textbook passages. Some imported questions test procedure rather than positioning; preserve source and request current class/protocol evidence. |
| Source passages and figures for remaining flagged anatomical landmarks, projection/respiration details, pathology, criteria and radiographic image-dependent items | The supplied Atlas PDF is available, but the item-by-item verification is unfinished. Inspect actual pages and images, not only extracted text or test-bank key comparisons. |

## Targeted discrepancies and priorities

- `RAD106-ch09-094`: TB-key mismatch; atlas pp. 729/731 supports caudad angulation under specific support/pelvic-width conditions. Resolve against the course version.
- `RAD106-ch11-087`: anatomical carotid canal vs TB foramen lacerum mismatch; atlas p. 843. Verify revised stem and comparable alternatives.
- `pos1-06-19017beceaec`, `pos1-06-d680c8ce5d73`: preserve current class access; PA/PA axial clavicle coverage requires actual syllabus/lab list.
- `RAD106-ch12-012`, `RAD106-ch12-014`: trauma hip scope awaits RAD106 syllabus.
- `elbow/coyle-90`, `elbow/coyle-80`: CR target/entrance distinction in generated quiz; atlas p. 344. Review guide datasets separately; no edits proposed.
- `foot/ap`, `foot/ap-axial`, `knee/lateral`, `chest/lateral`: inspect projection-specific criteria and generator context per audit report.
- Source metadata statuses requiring reconciliation: 20 different-key-text results, 28 similar (not exact) key results, 11 page conflicts, 83 unparsed items, 716 without identifiable TB item metadata. These are evidence flags, not automatic corrections.
- Every guide-derived card and every projection quiz dataset entry remains in the guide verification queue. See coverage and the generator report.

## Priority question IDs by course/chapter

IDs below are original stable IDs, including both unresolved questions and provisional proposals. Refer to the corresponding coverage row for the exact issue flags, source status, source candidate pages and original path.

### RAD 105 / Ch 1 — 49

- `pos1-01-87e41459cfe0`, `pos1-01-130438f9dc6e`, `pos1-01-14ed22ccc6de`, `pos1-01-4aeeae210200`, `pos1-01-96c2b3bd4f6a`, `pos1-01-3c9f52c265f7`, `pos1-01-bd388a4a5325`, `pos1-01-8559ddbe8a92`
- `pos1-01-24be4226947c`, `pos1-01-e2d0f7a61d7b`, `pos1-01-483e3e0d4238`, `pos1-01-66933364c86d`, `pos1-01-f044255fb0a4`, `pos1-01-62d116c6fdbf`, `pos1-01-0e858c6ce799`, `pos1-01-3247ec6a9049`
- `pos1-01-b88f61fd4881`, `pos1-01-3f8a4a71a03f`, `pos1-01-a291c1cd4c4a`, `pos1-01-bde9caa0054f`, `pos1-01-c500c2b0dfed`, `pos1-01-71f72f7482ea`, `pos1-01-95eb2591da91`, `pos1-01-1b1d07479ad9`
- `pos1-01-c2c9fbce7b66`, `pos1-01-8ef35858554d`, `pos1-01-2db4cd691241`, `pos1-01-db7264e77544`, `pos1-01-2d80702425c4`, `pos1-01-8e9630be025a`, `pos1-01-b05cf11e7c3e`, `pos1-01-2e8dd5f4764a`
- `pos1-01-6897b10ea7fc`, `pos1-01-1b04d4d816e7`, `pos1-01-90b8c69df401`, `pos1-01-c2ba70812467`, `pos1-01-094cdd2ae9ad`, `pos1-01-9c7366457c75`, `pos1-01-9ea870c703da`, `pos1-01-d8efdae1d712`
- `pos1-01-cc2a3eabdffe`, `pos1-01-aff6bffb9c58`, `pos1-01-044d1e9a1fc6`, `pos1-01-f0dcf5c569b3`, `pos1-01-8fa21913677c`, `pos1-01-e61782b1b245`, `pos1-01-54821bf2d4ea`, `pos1-01-0d83704d88b5`
- `pos1-01-8fb6c4fcc5db`

### RAD 105 / Ch 2 — 84

- `pos1-02-470890867a89`, `pos1-02-8542b9f711e3`, `pos1-02-887a90eea46d`, `pos1-02-01d647eeb583`, `pos1-02-28829bb06b49`, `pos1-02-12d457bd6ded`, `pos1-02-cb112edc53e3`, `pos1-02-ca15ce9f2e87`
- `pos1-02-d51f775cd3ce`, `pos1-02-4fa03c251d4e`, `pos1-02-9b0b283ac97f`, `pos1-02-f655612e20f4`, `pos1-02-0dee91d3ed2a`, `pos1-02-3151ecca71de`, `pos1-02-9e45840de9a2`, `pos1-02-2919ae891fe9`
- `pos1-02-6a26f0dfe474`, `pos1-02-1dbbd7ada19e`, `pos1-02-8136832d5601`, `pos1-02-beefadf254ac`, `pos1-02-50ba00697e04`, `pos1-02-9b38c3461f0b`, `pos1-02-0deacb198175`, `pos1-02-0317938aa000`
- `pos1-02-6e88dfcb8104`, `pos1-02-92c44e1e01f0`, `pos1-02-7fdad8c7d16e`, `pos1-02-882c61d3df6b`, `pos1-02-797ceef51804`, `pos1-02-95bd543db1bc`, `pos1-02-9878ff64978a`, `pos1-02-7fa6efe87618`
- `pos1-02-744edaf67de8`, `pos1-02-10b57311a64e`, `pos1-02-277ff2af6e53`, `pos1-02-af054548106c`, `pos1-02-dbd45644b7d1`, `pos1-02-2442b732b5e2`, `pos1-02-ce0aba249dcd`, `pos1-02-82c4c3020369`
- `pos1-02-a9e2e237c993`, `pos1-02-784c5498b43c`, `pos1-02-9ddba7c5e11d`, `pos1-02-468705a31b37`, `pos1-02-367943ecd943`, `pos1-02-81e189e92ca1`, `pos1-02-5ca7b5943abb`, `pos1-02-56b2939c8aae`
- `pos1-02-aab823d6cc79`, `pos1-02-3304227e3c51`, `pos1-02-3378916203ce`, `pos1-02-9813a5cdd2d6`, `pos1-02-e5535bd87f8d`, `pos1-02-deea70fa31ab`, `pos1-02-a8435072c884`, `pos1-02-7a47307c7eb9`
- `pos1-02-17a8a089125c`, `pos1-02-0245ecadc39f`, `pos1-02-02db57a95263`, `pos1-02-bd5704105516`, `pos1-02-85a8707a48d9`, `pos1-02-e36bdd86d6d5`, `pos1-02-39db9e356750`, `pos1-02-648e71c30659`
- `pos1-02-0a6583a7ef5a`, `pos1-02-393f2de1e6b8`, `pos1-02-14cb219adaa6`, `pos1-02-9f814eb273ce`, `pos1-02-26bf9e87bca7`, `pos1-02-2190465f3fb5`, `pos1-02-b8a9cebb6747`, `pos1-02-c64d84f3ace0`
- `pos1-02-6e34d5ddf247`, `pos1-02-2fab88ffe48e`, `pos1-02-e6f729722d7b`, `pos1-02-899809c34881`, `pos1-02-425c2926bc35`, `pos1-02-5760acb1d143`, `pos1-02-79e01852b9d3`, `pos1-02-d214987d5f74`
- `pos1-02-fb1d10b5b905`, `pos1-02-6d051580ab72`, `pos1-02-ea485f025dda`, `pos1-02-778fa6908ec7`

### RAD 105 / Ch 3 — 134

- `pos1-03-5782f75aea77`, `pos1-03-77bf9bf91cea`, `pos1-03-d8e697514856`, `pos1-03-d000390af329`, `pos1-03-a7ed82100225`, `pos1-03-7a049c90aa24`, `pos1-03-f44c2a2bd776`, `pos1-03-2005be687800`
- `pos1-03-ac2879ada39c`, `pos1-03-ab76c089a9de`, `pos1-03-c9333917c0aa`, `pos1-03-157ad57880e7`, `pos1-03-4bb91763379c`, `pos1-03-af0defdd9733`, `pos1-03-583b8133369f`, `pos1-03-41f880c16a11`
- `pos1-03-61c3fed0ab3e`, `pos1-03-b3fac2fcb03d`, `pos1-03-73dba069fe64`, `pos1-03-6246d7bb9244`, `pos1-03-5aabf40e5d0d`, `pos1-03-32d0c95f2821`, `pos1-03-96c0eec4be70`, `pos1-03-8b909391ce8a`
- `pos1-03-994f6db8e3c9`, `pos1-03-3aaca7703ebd`, `pos1-03-1c6e8ca37aa5`, `pos1-03-db7caae9bb3a`, `pos1-03-fb83a4038be9`, `pos1-03-2fe6b11a026a`, `pos1-03-543bba616136`, `pos1-03-90c7b70e5f96`
- `pos1-03-9c8612152254`, `pos1-03-01c133719889`, `pos1-03-452c140c4e45`, `pos1-03-c99f90b57361`, `pos1-03-faa34b9648df`, `pos1-03-175d8d5bdfdf`, `pos1-03-021956d2998d`, `pos1-03-f336578514eb`
- `pos1-03-42808fb71b9a`, `pos1-03-3bbdf3b367a6`, `pos1-03-a04a8f22732d`, `pos1-03-1ca09b657d37`, `pos1-03-57169d9ebd12`, `pos1-03-4f4e8c149e16`, `pos1-03-1a29e3239c87`, `pos1-03-c30d2742c46f`
- `pos1-03-956204047270`, `pos1-03-1ae12d12d1ff`, `pos1-03-a09f32f16476`, `pos1-03-7470124e2b36`, `pos1-03-facc005bd6ed`, `pos1-03-b7c736783066`, `pos1-03-1bee2309da5d`, `pos1-03-b2bb128194e0`
- `pos1-03-04dc0286d67e`, `pos1-03-4ffb54f29f46`, `pos1-03-58d8028e675d`, `pos1-03-72565536ef9b`, `pos1-03-08dc5962f951`, `pos1-03-589c87afa754`, `pos1-03-d8bc488aa0a3`, `pos1-03-974e9488a754`
- `pos1-03-b9bc48e8425b`, `pos1-03-a9f2dba64218`, `pos1-03-28605d8abe72`, `pos1-03-3455a698a634`, `pos1-03-7018f1e921f8`, `pos1-03-7e8942656d51`, `pos1-03-e35ab43fef3a`, `pos1-03-350a196011c3`
- `pos1-03-ecb0fc24d9d2`, `pos1-03-3b0511f8cc6e`, `pos1-03-2fe269741720`, `pos1-03-0756732f7e19`, `pos1-03-070fdbf2d3bc`, `pos1-03-732838af44d7`, `pos1-03-5ff5ad4f13df`, `pos1-03-31c4c905c205`
- `pos1-03-eec7d76490d9`, `pos1-03-4df738191ac8`, `pos1-03-cb8aca4fd361`, `pos1-03-9f07020656fa`, `pos1-03-0153cd82bedc`, `pos1-03-99d0b3398a01`, `pos1-03-466e03515b4a`, `pos1-03-7818de2de5e0`
- `pos1-03-6cdb739d0a53`, `pos1-03-48e64eefae31`, `pos1-03-a55765099e97`, `pos1-03-48e1a87c962e`, `pos1-03-f652a102adde`, `pos1-03-083dac1d5099`, `pos1-03-83eb0f6704ab`, `pos1-03-c7e0adee6197`
- `pos1-03-7404914ab894`, `pos1-03-df8ee1b35416`, `pos1-03-b13c068ca370`, `pos1-03-53f010197265`, `pos1-03-02f3cd70e3d6`, `pos1-03-791c113b3db8`, `pos1-03-02b8b39d9db4`, `pos1-03-9a40738c1009`
- `pos1-03-3d995429829f`, `pos1-03-3b113bac06f8`, `pos1-03-24f19d2b8ac7`, `pos1-03-3b3faee30557`, `pos1-03-da7ed8c5a473`, `pos1-03-f363a36d6559`, `pos1-03-9dc2ee7cfb18`, `pos1-03-6a3cd30f483d`
- `pos1-03-d430daa83029`, `pos1-03-8e178d2659a3`, `pos1-03-2c25f145541e`, `pos1-03-313103d188d4`, `pos1-03-928cb9c26418`, `pos1-03-6bda28e6421c`, `pos1-03-71704cb34ab9`, `pos1-03-86c73a0a8a81`
- `pos1-03-a1521d52d41d`, `pos1-03-8f6695b9e25c`, `pos1-03-7c2234c6e41a`, `pos1-03-7b9f5e7fb3c3`, `pos1-03-c41d400b47e7`, `pos1-03-dafb1d9641fc`, `pos1-03-d4fb2a0afdf0`, `pos1-03-ab1a48df7eda`
- `pos1-03-9db1d4ae3d47`, `pos1-03-e6fddc02d07f`, `pos1-03-0b5a2a75ab1b`, `pos1-03-d57803538508`, `pos1-03-a631f34e5ea4`, `pos1-03-02a67d213627`

### RAD 105 / Ch 4 — 60

- `pos1-04-7212efb8b401`, `pos1-04-5b75d7fc1066`, `pos1-04-dda7e45e2511`, `pos1-04-564bfa87293a`, `pos1-04-717d835f21bb`, `pos1-04-1a8f5d52d763`, `pos1-04-789f6d2e48f4`, `pos1-04-78d268118e3a`
- `pos1-04-e1c615565e5e`, `pos1-04-5faca9db51f8`, `pos1-04-250221d7353c`, `pos1-04-befdbb9eaf0a`, `pos1-04-756d34c4d7d8`, `pos1-04-d9e679a33cc4`, `pos1-04-9ed44b06531e`, `pos1-04-b36685aeecae`
- `pos1-04-9cb7801bbf67`, `pos1-04-979b2d99de62`, `pos1-04-bf107b48c646`, `pos1-04-f6ef782687d9`, `pos1-04-8551c5dc7d79`, `pos1-04-98a0180fb196`, `pos1-04-d62955d4246a`, `pos1-04-f45469c745dc`
- `pos1-04-18e8a67cf00a`, `pos1-04-1709babd5ba7`, `pos1-04-67f77f676ad1`, `pos1-04-51de1be9070d`, `pos1-04-c64f2d9ffb3f`, `pos1-04-905edf5b97a0`, `pos1-04-faaa63103561`, `pos1-04-6afbe7e60c3b`
- `pos1-04-118c2fbb5192`, `pos1-04-a1ca769f35cc`, `pos1-04-565352a083a8`, `pos1-04-1034a9997639`, `pos1-04-c5f248309f0b`, `pos1-04-51b41d62aaab`, `pos1-04-ec4a60c2b279`, `pos1-04-93eaafd8b6e3`
- `pos1-04-135779f0cbb7`, `pos1-04-8ddf96f6eb2c`, `pos1-04-e40ac2e0d4a4`, `pos1-04-fda41c5f0a05`, `pos1-04-3657f8a6f881`, `pos1-04-3ed428dd6f89`, `pos1-04-3591ce76cfc3`, `pos1-04-c6d13459e425`
- `pos1-04-66ef4d0e6c72`, `pos1-04-12c8ea76498a`, `pos1-04-c1c70d6164a0`, `pos1-04-577f0975ca94`, `pos1-04-dd0ed5b387a1`, `pos1-04-9c47288c879d`, `pos1-04-15e3c90da3b6`, `pos1-04-12f44acea1e9`
- `pos1-04-9b7bcc87fe34`, `pos1-04-edc895d74791`, `pos1-04-8282d9952e06`, `pos1-04-fc6c839966df`

### RAD 105 / Ch 5 — 152

- `pos1-05-32993a3f43df`, `pos1-05-6e749ba28129`, `pos1-05-065c3ebe5e19`, `pos1-05-88497d25412e`, `pos1-05-b7e6912b3d0f`, `pos1-05-1ee7562fa98b`, `pos1-05-acaf9a69843c`, `pos1-05-67b4d6e6253f`
- `pos1-05-290b1afedd19`, `pos1-05-8397776da5d5`, `pos1-05-d22932d6ed44`, `pos1-05-376c4cead92f`, `pos1-05-9bac2e33337f`, `pos1-05-50287066dcec`, `pos1-05-0353d77c8a8f`, `pos1-05-240767aa67bf`
- `pos1-05-3bb058d5606e`, `pos1-05-64d2b59ea411`, `pos1-05-1b5bf0993e03`, `pos1-05-9d1204f6b43b`, `pos1-05-f07c963d8d8c`, `pos1-05-dd71cb14afa3`, `pos1-05-53ca1e06593c`, `pos1-05-6e61965b287b`
- `pos1-05-6eece9cd1495`, `pos1-05-af5cc21388e9`, `pos1-05-9bc7c1a54d9f`, `pos1-05-e276a72f4f5a`, `pos1-05-9d174d91bdf8`, `pos1-05-a8fb4cdaa0c5`, `pos1-05-e76e8475fc7c`, `pos1-05-3dfd52628f55`
- `pos1-05-440b7190ca39`, `pos1-05-a56bf53e23ad`, `pos1-05-df0460e020cf`, `pos1-05-08aa10e24691`, `pos1-05-071a1b8118c1`, `pos1-05-e7e0ea62fd06`, `pos1-05-837b6a7ab863`, `pos1-05-5d4ac2903418`
- `pos1-05-991ab01d16f3`, `pos1-05-424e38b94ec3`, `pos1-05-227fa9d76907`, `pos1-05-150696047225`, `pos1-05-57acd875abcf`, `pos1-05-e37cf594044f`, `pos1-05-bc0fd11b3b42`, `pos1-05-c748cddd0925`
- `pos1-05-63e27bd6f08a`, `pos1-05-3d3aab881891`, `pos1-05-729260e92c44`, `pos1-05-dc1797cbb033`, `pos1-05-5ad75128dee0`, `pos1-05-2918f71c201f`, `pos1-05-651e3e14623c`, `pos1-05-bdca714d9654`
- `pos1-05-6ba6f136c46b`, `pos1-05-f8b65b33a53a`, `pos1-05-121defe0f33e`, `pos1-05-f6bfd5f91fbb`, `pos1-05-c6722a5e833d`, `pos1-05-518674bcf3e4`, `pos1-05-a1761beab4e7`, `pos1-05-16a3bb518ad5`
- `pos1-05-16663b52a0e0`, `pos1-05-27aec197ac66`, `pos1-05-28ab81f059af`, `pos1-05-aea10f7d8f36`, `pos1-05-88600f3f53ad`, `pos1-05-08062e31ef49`, `pos1-05-313afd60b09f`, `pos1-05-66f9848a9fd5`
- `pos1-05-909ecd4d7751`, `pos1-05-1535c959cd23`, `pos1-05-fc15793aa0c8`, `pos1-05-0fff5c8a489d`, `pos1-05-e1240db7a58d`, `pos1-05-21a5bcdf4009`, `pos1-05-aac5f35ae18d`, `pos1-05-8b8c5be7dda5`
- `pos1-05-30b950610a18`, `pos1-05-740108ef0e2a`, `pos1-05-e2980b2f6775`, `pos1-05-e8268f3e0997`, `pos1-05-d004ca34f4f1`, `pos1-05-7cf9394a6f29`, `pos1-05-a8361701b84f`, `pos1-05-65822a6a1914`
- `pos1-05-2bfa37c2bcc7`, `pos1-05-49f5609e3121`, `pos1-05-cb8b84890caa`, `pos1-05-8782fba858eb`, `pos1-05-4f3a1fae462f`, `pos1-05-1a6d82ad7e86`, `pos1-05-f82b1cbab72c`, `pos1-05-5403bb53cb20`
- `pos1-05-5995886680e7`, `pos1-05-6b6181b5bb01`, `pos1-05-36c6697edf5b`, `pos1-05-4d04b61ee21a`, `pos1-05-423bfe2101a6`, `pos1-05-4b8ac653d301`, `pos1-05-2fe2b31213f1`, `pos1-05-5aedb1c4c373`
- `pos1-05-f9a072448793`, `pos1-05-dc3f089dd45b`, `pos1-05-33782dc8bda5`, `pos1-05-2cfd4a1a76e1`, `pos1-05-82c7f8485f80`, `pos1-05-dbaa3bf9aa0f`, `pos1-05-0d80d270145f`, `pos1-05-8214baed14ec`
- `pos1-05-d24e101a891b`, `pos1-05-34999425b619`, `pos1-05-860e1e7edd15`, `pos1-05-4853e6f4dc96`, `pos1-05-d3eac1c39e64`, `pos1-05-62bc2c57b3ad`, `pos1-05-87e2fafd72cb`, `pos1-05-46261f80a931`
- `pos1-05-ab33aa184481`, `pos1-05-180c7ab2ba0e`, `pos1-05-2cb016cf965c`, `pos1-05-56d39a00ad8f`, `pos1-05-8f11fb725937`, `pos1-05-78d2878ef36b`, `pos1-05-b5de93bdf8e6`, `pos1-05-9d30b45c6291`
- `pos1-05-52d200812512`, `pos1-05-f633ae405801`, `pos1-05-5c6a767092ed`, `pos1-05-b7de34c8d0e1`, `pos1-05-03f4549d1246`, `pos1-05-c1f99e056551`, `pos1-05-af4ef106124a`, `pos1-05-80834df178e4`
- `pos1-05-37b4bc522241`, `pos1-05-b20d02b743de`, `pos1-05-c45a54428e1a`, `pos1-05-e27a076cc642`, `pos1-05-65a9351d5fc4`, `pos1-05-400384aaf37f`, `pos1-05-7c864ff057ab`, `pos1-05-1f647b262472`
- `pos1-05-1d4ae186fa82`, `pos1-05-879561338c1a`, `pos1-05-ff9cd29d8b6d`, `pos1-05-3d110f5fa7f7`, `pos1-05-5dc0f72be1c2`, `pos1-05-a6e026a15bb7`, `pos1-05-190bbdbdc5e1`, `pos1-05-d403d08f26b5`

### RAD 105 / Ch 6 — 87

- `pos1-06-97e4e1413da4`, `pos1-06-f37a491a3e6a`, `pos1-06-d3fdd691c535`, `pos1-06-52116fac5dfe`, `pos1-06-a04ad0e8bfa8`, `pos1-06-e801eb29fa0d`, `pos1-06-02fc9e4ae98f`, `pos1-06-a9f459159843`
- `pos1-06-4e5c64b5edd9`, `pos1-06-ed83f62776a0`, `pos1-06-bfba63bb8d00`, `pos1-06-7b3db0b845fe`, `pos1-06-30591a6f7f44`, `pos1-06-5cd6e1197987`, `pos1-06-d680c8ce5d73`, `pos1-06-79970907f109`
- `pos1-06-01da6d7163f7`, `pos1-06-647d46001181`, `pos1-06-19017beceaec`, `pos1-06-e4560bf4d6a8`, `pos1-06-60180f537cdf`, `pos1-06-1bb07d215075`, `pos1-06-7bae26931827`, `pos1-06-98be8306b619`
- `pos1-06-a18d6af05471`, `pos1-06-fb95ab949525`, `pos1-06-1944d3ec4a4e`, `pos1-06-aa56bb68b183`, `pos1-06-289fc735650d`, `pos1-06-892f6f541892`, `pos1-06-ae6871f97071`, `pos1-06-1487b69b161f`
- `pos1-06-773cdf44827e`, `pos1-06-2daf1bfdb0da`, `pos1-06-5c24bbcd3f74`, `pos1-06-d9907068cc5f`, `pos1-06-906f03fc843d`, `pos1-06-cb771871dc38`, `pos1-06-ad942867e5c6`, `pos1-06-7483e610c5cf`
- `pos1-06-14e752e8e482`, `pos1-06-02bf6a2ad4d4`, `pos1-06-9f3ecdbd435b`, `pos1-06-186b772a1414`, `pos1-06-b2077588d187`, `pos1-06-fa0f6d2b87fd`, `pos1-06-1d04f1866021`, `pos1-06-166414f04c9a`
- `pos1-06-01d82fe132be`, `pos1-06-0113bca4dc05`, `pos1-06-36fb540baec3`, `pos1-06-245bd598d0c7`, `pos1-06-4e126bfdfcd2`, `pos1-06-2db686699478`, `pos1-06-18d134416e76`, `pos1-06-8d8802650c81`
- `pos1-06-10551186af76`, `pos1-06-dbcb914dfe2f`, `pos1-06-e45382d2d4b8`, `pos1-06-f1c083b5675b`, `pos1-06-4d7a2fc7df5c`, `pos1-06-da90bbdbf6d9`, `pos1-06-7567a6e9302a`, `pos1-06-b60c85560025`
- `pos1-06-18016cbfc7e8`, `pos1-06-11e582c6e609`, `pos1-06-69617c70fcfa`, `pos1-06-2f8a03ce2d13`, `pos1-06-607b719680fa`, `pos1-06-d65d7fe952f0`, `pos1-06-64332d2d6036`, `pos1-06-358c1aaa38da`
- `pos1-06-ce80b314bd92`, `pos1-06-986a26c99151`, `pos1-06-755310530d0c`, `pos1-06-e343cef08c19`, `pos1-06-7bc0050f53ed`, `pos1-06-cee8790d3e16`, `pos1-06-fd1d77e4b2fd`, `pos1-06-05d4e24b359e`
- `pos1-06-726b21730376`, `pos1-06-e9073c3b25c4`, `pos1-06-d6bf52e2e545`, `pos1-06-0cc620574c32`, `pos1-06-97f6067e4756`, `pos1-06-23ea0f548bc9`, `pos1-06-a6358c1c7c54`

### RAD 105 / Ch 7 — 128

- `pos1-07-9b438b344f0a`, `pos1-07-b569c737c5ce`, `pos1-07-b77a31d720f4`, `pos1-07-4a4d5542158e`, `pos1-07-ae077e219c4b`, `pos1-07-b863ed242e5b`, `pos1-07-61f18fec1160`, `pos1-07-f83eef1e3196`
- `pos1-07-62fe427330f5`, `pos1-07-d0c71fc21f73`, `pos1-07-e890099d21b1`, `pos1-07-eccb0c6db588`, `pos1-07-be3ba7644a0d`, `pos1-07-f563e6c3d860`, `pos1-07-24535de0270f`, `pos1-07-6c3845eaed68`
- `pos1-07-339e9671d74c`, `pos1-07-f66cdc9e8efc`, `pos1-07-888e641b2e45`, `pos1-07-97a8d03eec4a`, `pos1-07-4c0a7e7bb4eb`, `pos1-07-633942abbc76`, `pos1-07-78402ffc3c12`, `pos1-07-49b561761ea5`
- `pos1-07-122be679cd4f`, `pos1-07-3f32fb927e47`, `pos1-07-602c947e3355`, `pos1-07-b59b4c977929`, `pos1-07-04e2a12b4b6e`, `pos1-07-f521cee5a717`, `pos1-07-1f1856f8bbe7`, `pos1-07-e55e2ad13f5e`
- `pos1-07-18d3cfc9322b`, `pos1-07-47fb9b3253b9`, `pos1-07-3d280cb37bd1`, `pos1-07-66d8aaf8b58c`, `pos1-07-03c541c0d454`, `pos1-07-011336c66841`, `pos1-07-7c5a8cc4442b`, `pos1-07-2585b36eea4a`
- `pos1-07-0fb1a01ceb1e`, `pos1-07-b76c0a334cdc`, `pos1-07-018b5205dcd1`, `pos1-07-da9b4fbb41f6`, `pos1-07-4ff202dfdbfa`, `pos1-07-e20fbe971537`, `pos1-07-91e26714f87c`, `pos1-07-8b6e0efd44dc`
- `pos1-07-2b5e7f4d6104`, `pos1-07-20822131b392`, `pos1-07-d443e1115eab`, `pos1-07-fe753d1b6f3d`, `pos1-07-e7c151216fb7`, `pos1-07-ab9d6216c180`, `pos1-07-7a1154ebd3c0`, `pos1-07-1b5acb44a884`
- `pos1-07-f6b86d8547f2`, `pos1-07-9bb8e9133db2`, `pos1-07-bf53fcb9ca70`, `pos1-07-271942edf524`, `pos1-07-377c84a6be44`, `pos1-07-598bae5d4b5a`, `pos1-07-2bafa11f5a84`, `pos1-07-fd0662774af2`
- `pos1-07-b77b391f167b`, `pos1-07-660c87796dd0`, `pos1-07-2c62794f6bbb`, `pos1-07-8ca66e1b311e`, `pos1-07-abe5975cbcd4`, `pos1-07-cf83a0d30b5e`, `pos1-07-fee2073fddc4`, `pos1-07-cb714d670e59`
- `pos1-07-3d777b121bbf`, `pos1-07-fb420e0df105`, `pos1-07-68b7c68d2ff1`, `pos1-07-4ab4cf9c1dd1`, `pos1-07-6e84c172c362`, `pos1-07-e052c283e7da`, `pos1-07-00ca9ea40bc5`, `pos1-07-bfe002689810`
- `pos1-07-866f62ee68c5`, `pos1-07-5e90d4758d8a`, `pos1-07-8107648e8d02`, `pos1-07-bb7c3a4ae67a`, `pos1-07-849b2fe9e916`, `pos1-07-ef29ef763d4a`, `pos1-07-120897370fed`, `pos1-07-eabb07eaacc0`
- `pos1-07-bc9dd5fce151`, `pos1-07-000315a4ba0c`, `pos1-07-07d1923fa3ed`, `pos1-07-cf5655521859`, `pos1-07-793e4d33f9ae`, `pos1-07-a42411ab5610`, `pos1-07-b118c922991a`, `pos1-07-e6c91e5c020f`
- `pos1-07-db5ddbf84c9e`, `pos1-07-8bb0832775df`, `pos1-07-4ff23abe5080`, `pos1-07-1b347918370d`, `pos1-07-53ba52ebade5`, `pos1-07-0c27858de992`, `pos1-07-0e63698d94c9`, `pos1-07-9a04274a1a3f`
- `pos1-07-db983cef3eb3`, `pos1-07-8433fd27e89c`, `pos1-07-bffed511d0c1`, `pos1-07-f32b292bd929`, `pos1-07-853454c5b4ad`, `pos1-07-b3714349e1dc`, `pos1-07-6ac1b80fe843`, `pos1-07-c5a7f716475c`
- `pos1-07-bbfbb636353f`, `pos1-07-f13696adac31`, `pos1-07-45111ea09c3a`, `pos1-07-b8322d9dfbba`, `pos1-07-fa5173658472`, `pos1-07-aa912103bcd4`, `pos1-07-ecdc2e418997`, `pos1-07-7a80e66c240f`
- `pos1-07-76e7e1749f9e`, `pos1-07-1d12af40eb9b`, `pos1-07-9eca93466961`, `pos1-07-99b514534f2e`, `pos1-07-cd9e4e71dda5`, `pos1-07-3e21db043722`, `pos1-07-6901f5fc58c4`, `pos1-07-334b6522e2ae`

### RAD 105 / Ch 8 — 64

- `pos1-08-754e7d4e9c58`, `pos1-08-1b55b73d1a99`, `pos1-08-7be9659e8691`, `pos1-08-f1cd9d4c94ae`, `pos1-08-4339f3ed61ac`, `pos1-08-22e2ce41c5b1`, `pos1-08-4e7485b8a941`, `pos1-08-0699969577da`
- `pos1-08-2ef81a5b4847`, `pos1-08-1082544ab9a2`, `pos1-08-9c0c398ce00b`, `pos1-08-b36c20e40ba7`, `pos1-08-2e29a0227c90`, `pos1-08-693768455019`, `pos1-08-314b4a58f813`, `pos1-08-819c7994972a`
- `pos1-08-a8110043be71`, `pos1-08-79e01852b9d3`, `pos1-08-8da22ae85e6c`, `pos1-08-d86d45aae3a3`, `pos1-08-cade392d76c9`, `pos1-08-0966afd077f3`, `pos1-08-635c6fd9e84d`, `pos1-08-3670bb36f036`
- `pos1-08-4f77f43fb287`, `pos1-08-03931b343229`, `pos1-08-b32369ba12df`, `pos1-08-6503f03e78eb`, `pos1-08-f6eda1ed7934`, `pos1-08-e8f2b0e80c69`, `pos1-08-b5d082f94df4`, `pos1-08-832ec88207ec`
- `pos1-08-41e2cc3f300c`, `pos1-08-8b36faa96b6e`, `pos1-08-bb49ac4ce0af`, `pos1-08-8c12026a8812`, `pos1-08-4232c730b617`, `pos1-08-cfc07ee96a58`, `pos1-08-0510ed6f59f2`, `pos1-08-75a96be69526`
- `pos1-08-d4d9759a8c49`, `pos1-08-318f648ce484`, `pos1-08-d2a0bddecd7e`, `pos1-08-dd41e061833a`, `pos1-08-85ba899bd535`, `pos1-08-0c60afb89e96`, `pos1-08-4f76daa40e09`, `pos1-08-bd3791443529`
- `pos1-08-1568ce1e20ae`, `pos1-08-3fb8cd6dfd79`, `pos1-08-658bc8e39107`, `pos1-08-b3a073e8652f`, `pos1-08-982bde984641`, `pos1-08-4169818b574d`, `pos1-08-8f26600fc7cc`, `pos1-08-278c3991b80a`
- `pos1-08-12bfd748dd33`, `pos1-08-bde7552869b3`, `pos1-08-d0eacc951257`, `pos1-08-93e8b4014191`, `pos1-08-74b0ac376144`, `pos1-08-478eb700d266`, `pos1-08-740ce777818e`, `pos1-08-a4becfe04833`

### RAD 106 / Ch 9 — 10

- `RAD106-ch09-007`, `RAD106-ch09-033`, `RAD106-ch09-035`, `RAD106-ch09-041`, `RAD106-ch09-058`, `RAD106-ch09-065`, `RAD106-ch09-076`, `RAD106-ch09-123`
- `RAD106-ch09-153`, `RAD106-ch09-155`

### RAD 106 / Ch 10 — 8

- `RAD106-ch10-011`, `RAD106-ch10-014`, `RAD106-ch10-026`, `RAD106-ch10-035`, `RAD106-ch10-036`, `RAD106-ch10-043`, `RAD106-ch10-063`, `RAD106-ch10-065`

### RAD 106 / Ch 11 — 28

- `RAD106-ch11-001`, `RAD106-ch11-002`, `RAD106-ch11-003`, `RAD106-ch11-004`, `RAD106-ch11-005`, `RAD106-ch11-006`, `RAD106-ch11-007`, `RAD106-ch11-008`
- `RAD106-ch11-009`, `RAD106-ch11-010`, `RAD106-ch11-011`, `RAD106-ch11-020`, `RAD106-ch11-026`, `RAD106-ch11-042`, `RAD106-ch11-043`, `RAD106-ch11-051`
- `RAD106-ch11-063`, `RAD106-ch11-073`, `RAD106-ch11-079`, `RAD106-ch11-085`, `RAD106-ch11-088`, `RAD106-ch11-137`, `RAD106-ch11-145`, `RAD106-ch11-148`
- `RAD106-ch11-161`, `RAD106-ch11-175`, `RAD106-ch11-187`, `RAD106-ch11-188`

### RAD 106 / Ch 12 — 7

- `RAD106-ch12-003`, `RAD106-ch12-004`, `RAD106-ch12-006`, `RAD106-ch12-009`, `RAD106-ch12-010`, `RAD106-ch12-011`, `RAD106-ch12-015`

### RAD 106 / Ch 13 — 6

- `RAD106-ch13-006`, `RAD106-ch13-009`, `RAD106-ch13-010`, `RAD106-ch13-011`, `RAD106-ch13-012`, `RAD106-ch13-014`

### RAD 106 / Ch 14 — 6

- `RAD106-ch14-008`, `RAD106-ch14-009`, `RAD106-ch14-014`, `RAD106-ch14-015`, `RAD106-ch14-016`, `RAD106-ch14-018`

### RAD 106 / Ch 15 — 33

- `RAD106-ch15-001`, `RAD106-ch15-007`, `RAD106-ch15-012`, `RAD106-ch15-021`, `RAD106-ch15-029`, `RAD106-ch15-039`, `RAD106-ch15-041`, `RAD106-ch15-042`
- `RAD106-ch15-043`, `RAD106-ch15-044`, `RAD106-ch15-046`, `RAD106-ch15-050`, `RAD106-ch15-054`, `RAD106-ch15-055`, `RAD106-ch15-056`, `RAD106-ch15-057`
- `RAD106-ch15-058`, `RAD106-ch15-060`, `RAD106-ch15-061`, `RAD106-ch15-062`, `RAD106-ch15-065`, `RAD106-ch15-074`, `RAD106-ch15-082`, `RAD106-ch15-089`
- `RAD106-ch15-091`, `RAD106-ch15-095`, `RAD106-ch15-097`, `RAD106-ch15-106`, `RAD106-ch15-110`, `RAD106-ch15-115`, `RAD106-ch15-116`, `RAD106-ch15-125`
- `RAD106-ch15-133`

### RAD 106 / Ch 16 — 48

- `RAD106-ch16-002`, `RAD106-ch16-006`, `RAD106-ch16-007`, `RAD106-ch16-014`, `RAD106-ch16-019`, `RAD106-ch16-020`, `RAD106-ch16-027`, `RAD106-ch16-029`
- `RAD106-ch16-030`, `RAD106-ch16-031`, `RAD106-ch16-033`, `RAD106-ch16-034`, `RAD106-ch16-035`, `RAD106-ch16-036`, `RAD106-ch16-038`, `RAD106-ch16-039`
- `RAD106-ch16-040`, `RAD106-ch16-041`, `RAD106-ch16-042`, `RAD106-ch16-050`, `RAD106-ch16-051`, `RAD106-ch16-052`, `RAD106-ch16-053`, `RAD106-ch16-055`
- `RAD106-ch16-058`, `RAD106-ch16-059`, `RAD106-ch16-060`, `RAD106-ch16-064`, `RAD106-ch16-067`, `RAD106-ch16-069`, `RAD106-ch16-076`, `RAD106-ch16-078`
- `RAD106-ch16-079`, `RAD106-ch16-080`, `RAD106-ch16-081`, `RAD106-ch16-082`, `RAD106-ch16-083`, `RAD106-ch16-085`, `RAD106-ch16-086`, `RAD106-ch16-087`
- `RAD106-ch16-089`, `RAD106-ch16-090`, `RAD106-ch16-091`, `RAD106-ch16-094`, `RAD106-ch16-101`, `RAD106-ch16-102`, `RAD106-ch16-103`, `RAD106-ch16-104`

### RAD 106 / Ch 17 — 9

- `RAD106-ch17-004`, `RAD106-ch17-007`, `RAD106-ch17-008`, `RAD106-ch17-009`, `RAD106-ch17-014`, `RAD106-ch17-017`, `RAD106-ch17-018`, `RAD106-ch17-020`
- `RAD106-ch17-022`

### RAD 106 / Ch 20 — 14

- `RAD106-ch20-001`, `RAD106-ch20-002`, `RAD106-ch20-003`, `RAD106-ch20-005`, `RAD106-ch20-006`, `RAD106-ch20-008`, `RAD106-ch20-009`, `RAD106-ch20-010`
- `RAD106-ch20-012`, `RAD106-ch20-013`, `RAD106-ch20-014`, `RAD106-ch20-016`, `RAD106-ch20-017`, `RAD106-ch20-018`

### RAD 106 / Ch 21 — 7

- `RAD106-ch21-004`, `RAD106-ch21-005`, `RAD106-ch21-007`, `RAD106-ch21-010`, `RAD106-ch21-011`, `RAD106-ch21-015`, `RAD106-ch21-016`

### RAD 106 / Ch 22 — 8

- `RAD106-ch22-005`, `RAD106-ch22-006`, `RAD106-ch22-011`, `RAD106-ch22-015`, `RAD106-ch22-016`, `RAD106-ch22-019`, `RAD106-ch22-024`, `RAD106-ch22-028`

### RAD 106 / Ch 23 — 11

- `RAD106-ch23-001`, `RAD106-ch23-002`, `RAD106-ch23-003`, `RAD106-ch23-004`, `RAD106-ch23-005`, `RAD106-ch23-006`, `RAD106-ch23-009`, `RAD106-ch23-010`
- `RAD106-ch23-012`, `RAD106-ch23-017`, `RAD106-ch23-019`

## Remaining independent checks

All items without direct checked pages are queryable in coverage by atlas_verification. The 130 guide card and 130 quiz rows have their own explicit source review status. Resolve evidence by chapter and record exact PDF page/figure, the claim checked, any conflict with course materials, and approval disposition before closing this queue.
