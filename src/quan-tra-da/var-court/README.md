# Phiên Tòa VAR

Phiên Tòa VAR is the football satire subproject of Quán Trà Đá on Peace Bóng Đá. It uses the existing Remotion application for Vietnamese shorts about disputed football incidents, with fictional courtroom and VAR debate, reconstructions, tactical explanations, and pitch-side reactions. The parent [series configuration](../series.config.ts) sets the 1080 × 1920 canvas, 30 fps, and Shorts safe zones.

## Directory layout

```text
var-court/
  compositions.tsx      # Studio registration and temporary project preview
  characters/
    coaches/
    players/            # Outfield players and goalkeepers
    referees/           # Referees and VAR officials
  outfits/
  sets/
  props/
  episodes/
  showcases/
  README.md
```

Empty production directories use the repository's `.gitkeep` convention. Use kebab-case directories, lowercase snake_case character IDs, and PascalCase React components.

## Resource ownership

- **Character Kit** owns vector rendering, anatomy, proportions, face and hair geometry, clothing primitives, accessories, joints and sockets, poses, expressions, gaze, blinking, lip-sync, and secondary motion. Use the local package's public imports. Generic geometry or layering gaps belong in the kit and should be recorded for review.
- **Quán Trà Đá** owns resources reused by both formats. Import the existing cast adapter, shot helpers, typography, audio cues, subtitles, watermark, and end card where applicable.
- **VAR Court** owns its football identities, reusable outfits, sets, and props. Use club-inspired colors and original graphics. Match the parent rig's proportions, stroke, flat fills, cel shading, and scale.
- **Episodes** own match research, dramatized dialogue, timelines, cameras, staging, inserts, and one-off props and effects. Promote assets when a second episode needs them, to VAR Court if football-format-specific or to the parent shared area if both formats use them. Keep imports out of sibling episode directories.

## Characters and outfits

Store coach definitions in `characters/coaches/` using [CharacterDefinition and createCastComponent](../characters/base.tsx). Store identity and stable physical traits in the definition's `baseAppearance`. Supply the schema's required `defaultOutfit` as an [OutfitSpec](../shared/types.ts) and use named or inline outfit overrides for wardrobe changes. Keep team and season affiliation in episode data or outfit selection. Set emotion, pose, gaze, and speech per performance and keep placement in staging. Use the same ID and appearance across club changes, contexts, and outfits.

The installed local kit exposes `CharacterAppearance`, with `round`, `oval`, and `square_jaw` head shapes. Proportions include `headRadius`, `torsoHeight`, `shoulderWidth`, `armLength`, `legLength`, and optional `belly`. Skin, hair, eye, beard, and outline colors and facial `ageLines` help distinguish likenesses. Short-hair starting points include `side_part`, `slick_back_executive`, `layered_mens`, `messy_fringe_short`, `short_spiky`, and `bald`. Beard presets include `none`, `stubble`, `mustache`, `goatee`, `chin_strap`, `full_beard`, and `trimmed_executive_beard`.

Coaching wardrobe can use `windbreaker`, `polo_shirt`, `hoodie`, `bomber_jacket`, `sweater_over_shirt`, or `suit_jacket` with `track_pants`, `sweatpants_jogger`, plain `pants`, and `shoes`. The public appearance schema uses preset silhouettes, with no independent hair-part direction or custom nose geometry field. Inspect the likeness at all angles before proposing a reusable kit improvement.

## Views and showcase workflow

Kit view IDs match the review names directly: `front`, `back`, `side_left`, `side_right`, `three_quarter_left`, and `three_quarter_right`. View suffixes describe screen-facing direction. CHAR-LEFT and CHAR-RIGHT describe the character's anatomy. In front view CHAR-LEFT appears on screen-right. In back view it appears on screen-left. For ordinary turned-view arm IK, use [naturalElbowBend](../shared/shots/armIk.ts) on both arms and inspect occlusion throughout the movement.

The [Episode 2 CharacterSheet](../episodes/ep02-tien-bo/CharacterSheet.tsx) demonstrates neutral full-body turnarounds and facial close-ups with the series cast wrappers. It is cast-specific and shows five angles. The [RigShowcase](../../compositions/RigShowcase.tsx) demonstrates the kit's pose blending, view resolution, and SRT-driven lip-sync with its demo cast. The kit source also includes `src/demo/Ep05Assets6ViewsDemo.tsx` as a six-angle reference. Assemble future review layouts with the same cast adapter and rig. Start with `idle` and `neutral`, then inspect silhouette, outlines, hairline, facial hair, clothes, joint placement, and occlusion from all six angles. Add face close-ups, gaze and blink tests, mouth samples, and motion tests such as `crossed_arms`, `point_forward`, and `thinking` with `cold_pro`, `suspicious`, `surprised`, or `angry`.

Register the review compositions from `showcases/` in a nested `Showcases` folder in [compositions.tsx](compositions.tsx). Register future episode folders under `Episodes` there, following the parent series' per-episode `compositions.tsx` pattern. The existing root mounts the parent registrar, which mounts `Var-Court`.

## Episode workflow

Place each episode under `episodes/epNN-short-title/`. Keep sourced match facts separate from fictional beats. Adapt the parent [shared types](../shared/types.ts), [shot timing and audio helpers](../shared/shots/index.ts), and [end card](../shared/EndCard.tsx). The parent camera framing and staging helpers have tea-stall assumptions to review before use on another set. Episode 2's [name tags](../episodes/ep02-tien-bo/nameTags.ts) and Episode 3's [effects](../episodes/ep03-tra-gop-diem/fx/) are references for later promotion if reused.

Keep Vietnamese dialogue and word timings in the existing production format and use separate English SRT sidecars. The parent TTS and SRT scripts currently discover episodes under the tea-stall episode root, and the speaker and voice types are tied to the parent cast. Extend that discovery and speaker configuration when a VAR Court episode needs them. Accept `SeriesEpisodeProps` and keep the parent Studio default `showSubtitles: true`. For clean video exports, pass `--props='{"showSubtitles":false}'` and deliver the SRT separately.

## Current status

`Quan-Tra-Da / Var-Court / VarCourtProjectPreview` remains the 90-frame registration check. `Quan-Tra-Da / Var-Court / Showcases` contains the two individual coach reviews and the shared comparison, pending visual approval. The `Episodes` folder is reserved for production compositions.

### Hai huấn luyện viên đầu tiên

| Nhân vật | Khuôn mặt, tóc và râu | Trang phục mặc định |
|---|---|---|
| [Xabi Alonso](characters/coaches/xabi_alonso.ts) | `square_jaw`, `slick_back_executive`, `stubble`, `ageLines: 0.27` | Windbreaker xanh navy, mảng xanh Chelsea, quần tối màu và giày sáng |
| [Andoni Iraola](characters/coaches/andoni_iraola.ts) | `oval`, `side_part`, `none`, `ageLines: 0.12` | Windbreaker than chì, mảng đỏ Liverpool, quần và giày tối màu |

Cả hai mặc định đứng `idle` với biểu cảm `neutral`. [coaching.ts](outfits/coaching.ts) cung cấp hai bộ đồ huấn luyện và bộ áo thun xám dùng chung. So sánh tóc ở cả sáu góc cho thấy `slick_back_executive` mở trán Alonso rõ hơn `side_part`, còn `side_part` giữ đường rẽ của Iraola rõ hơn `layered_mens`. Với Iraola, `none` gần tổng thể ảnh hơn mảng râu `stubble` thử nghiệm.

| Thông số rig | Alonso | Iraola |
|---|---:|---:|
| `headRadius` | 56 | 56 |
| `torsoHeight` | 140 | 136 |
| `shoulderWidth` | 87 | 85 |
| `armLength` | 134 | 133 |
| `legLength` | 164 | 162 |
| `belly` | 0 | 0 |

Ảnh tham chiếu mùa 2026/27 gồm chân dung Liverpool, ảnh giới thiệu và ảnh sân đấu. Một số góc trong album câu lạc bộ không tải được nên đối chiếu ảnh thật chỉ bao phủ các góc truy cập được. Ảnh tham chiếu chỉ dùng để quan sát. [Hồ sơ Chelsea](https://www.chelseafc.com/en/teams/profile/xabi-alonso?ssoc=1) · [Ảnh Alonso trên sân](https://www.goal.com/en-ke/lists/moises-caicedo-marco-palestra-injury-chelsea-xabi-alonso-luton/blt66d2e397bb042c83) · [Hồ sơ Liverpool](https://www.liverpoolfc.com/teams/mens-team/andoni-iraola) · [Ảnh giới thiệu Iraola](https://www.liverpoolfc.com/news/andoni-iraola-interview-i-understand-what-expected-and-im-ready-challenge)

### Khung hình duyệt

Mỗi composition dài 360 frame, chia thành bốn trang, mỗi trang 90 frame.

| Composition | Frame 0 | Frame 90 | Frame 180 | Frame 270 |
|---|---|---|---|---|
| `VarCourtXabiAlonsoShowcase` | Toàn thân, 6 góc | Cận mặt, 6 góc | Biểu cảm | Tư thế |
| `VarCourtAndoniIraolaShowcase` | Toàn thân, 6 góc | Cận mặt, 6 góc | Biểu cảm | Tư thế |
| `VarCourtCoachComparison` | Trang phục huấn luyện | Trang phục trung tính | Cận mặt chính diện | Cận mặt 3/4 trái |

Ảnh kiểm tra nằm trong `out/var-court/` với hậu tố `f000` hoặc `f090`.

### Giới hạn Character Kit cần xem xét

| Hạng mục | Mục tiêu, API đang dùng và giới hạn quan sát được | Nhân vật và góc ảnh hưởng | Cải tiến dùng chung nếu cần sát ảnh hơn |
|---|---|---|---|
| Dáng tóc, đường chân tóc, ngôi | `slick_back_executive` mở trán nhưng đường tóc tròn và khá đối xứng. `side_part` có ngôi rõ ở chính diện và 3/4, nhưng hai mặt nghiêng giản lược ngôi và khối tóc. Cả hai preset có khối tóc sau đầy hơn ảnh. | Cả hai, rõ nhất ở nghiêng, 3/4 và sau | Có. Thêm tham số thể tích đỉnh và hai bên, độ lùi thái dương và bên rẽ theo hệ tọa độ cơ thể. |
| Dáng đầu và hàm | `square_jaw` và `oval` phân biệt hai đường hàm, còn độ dài mặt, độ đầy má và góc cằm đi theo hình đầu dựng sẵn. | Cả hai, chính diện, 3/4 và nghiêng | Có. Tách tỷ lệ dài/rộng đầu, độ đầy má và góc hàm khỏi bán kính. |
| Mũi, mắt và lông mày | `headShape` và `neutral` giữ nét mặt ổn định. API diện mạo dùng chung dáng mũi, kích thước mắt và bề dày mày, nên chưa thể làm mắt Alonso hẹp hơn, mày Iraola dày và thẳng hơn hoặc tách hai dáng sống mũi. | Cả hai, các góc thấy mặt. Mũi rõ nhất ở nghiêng. | Có. Thêm tham số sống và độ nhô mũi, độ mở mắt, độ dày và đường cong lông mày, giữ biểu cảm độc lập. |
| Râu | `stubble` tạo mảng màu có biên rõ và độ đậm cố định trên Alonso. `none` bỏ lớp râu rất nhẹ của Iraola. Vùng quanh mép, độ bạc và mật độ râu trong preset còn giản lược. | Cả hai, chính diện, 3/4 và nghiêng | Có. Thêm mật độ, độ mờ, sắc xám và độ phủ độc lập cho má, hàm, cằm và mép. |
| Cấu trúc trang phục | `windbreaker.fadedColor` tô chung vai, khuỷu và nắp túi. `shoes` dùng màu thân giày đồng nhất, nên giày Alonso thiếu điểm nhấn navy và giày Iraola thiếu đế trắng. | Cả hai, mọi góc thấy áo và giày | Có. Tách kênh màu các mảng áo, thân giày, điểm nhấn và đế giày trong trình vẽ sẵn có. |
| Nhất quán giữa các góc | Tư thế `idle` của kit chiếu chân xa cao hơn chân gần ở góc 3/4. Vạch chuẩn chung căn theo đế thấp hơn. | Cả hai, 3/4 trái và phải | Chưa cần. Nếu sau này cần cùng cao độ trên bản duyệt kỹ thuật, dùng hướng dẫn mặt sàn có chiều sâu hoặc preset đứng chuyên cho turnaround. |
