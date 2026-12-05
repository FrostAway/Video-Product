# Tập 4 · Duyệt Prompt B

Mở composition `ep04-review-sheet`. Mỗi trang dài 5 giây ở 30 fps.

| Bắt đầu | Frame | Nội dung |
| --- | ---: | --- |
| 00:00 | 0 | Bố cục quán trà đã đổi chỗ Minh và Lực |
| 00:05 | 150 | Quầy, hành lang bị chặn, điểm đứng, cầm sổ, nhìn xuống và cúi xem tiền |
| 00:10 | 300 | Ba màn hình điện thoại và ba góc chiếu cùng một mô hình bóng–vạch |
| 00:15 | 450 | Minh khảo cổ, chổi, bia đá 2023 và mẫu bụi |
| 00:20 | 600 | Sáu trạng thái của cùng một tờ 10.000 đồng |
| 00:25 | 750 | 22 mẫu biểu cảm cho năm nhân vật |

## Bố cục và tiếp xúc

- Minh chuyển sang `(570, 1125)`, scale 1,12. Lực chuyển sang `(400, 1110)`, scale 1,18. Cả hai giữ `front`, mang ghế theo và giữ độ lệch giữa hông với mặt ghế của từng pose. Tay dùng world IK theo gối của chính nhân vật. Lực hạ cằm nhẹ để dáng ngồi trông lơ đãng.
- Hùng giữ `(200, 1239, 1.32, three_quarter_right)` và Tuấn giữ `(767, 1231, 1.32, three_quarter_left)`. Pose ngồi, chân, ghế, phụ kiện và cách phân lớp tay của Hùng giữ thông số đã duyệt.
- Lực dùng `layered_tee` mặc định. Kit dùng `outerState='on'` khi thiếu override, nên lớp ngoài che phần lớn hai lớp trong. Khi cần thấy từng lớp, dùng chế độ `half` hoặc `off` ở một beat có chủ ý.

## Chú Bảy

- Sau quầy `(772, 974, 0.79, front)`. Cạnh bàn `(719, 1158, 0.79, three_quarter_left)`, chung mặt phẳng chân ở y=1277 cho các mẫu đứng và cúi. Mẫu cúi dùng vai nghiêng, hông hạ và IK giữ hai chân. Khoảng cách từ socket lòng bàn tay đến điểm đặt tiền khoảng 4 px trong mẫu cúi.
- Quầy kết thúc ở x=885 và chân cột bắt đầu ở x=916, chừa khoảng 31 px trước nét viền. Chú Bảy không lọt qua khe đó. Quạt đứng bên trái cũng cản đường đi sát quầy. Hai đoạn đứt trên trang duyệt thể hiện hướng tiếp cận và điểm tắc, cùng phần đường còn lại từ vỉa hè vào bàn. Đoạn kết nối quanh cột chưa được xác nhận là có lối đi.
- Ngay cả khi được nối bằng đường thẳng giữa hai đoạn hướng dẫn, tuyến ước tính khoảng 608 px. Chu kỳ đi bộ của Kit ở scale hiện tại cho khoảng 122 px/s, tức tối thiểu khoảng 5 giây trong giả định lạc quan. Nhịp b25 chỉ có 2 giây. S42 chuyển sang tư thế cạnh bàn bằng cú cắt, để Prompt F chốt cách kể đoạn di chuyển.
- Sổ nợ hiện dùng bản bìa đóng có sẵn. Trang duyệt có điểm đặt sổ riêng bên trái tờ tiền. Nếu cần mở sổ khi quay, nên thêm một prop sổ dùng chung với khớp bìa và điểm tiếp xúc bàn tay.

## Kiểm tra khả năng diễn xuất

Các mẫu chính được định nghĩa trong `expressions.ts`. Những sắc thái gần nhau dùng chung preset cộng tham số mặt.

| Nhân vật | Cách dùng preset và tham số |
| --- | --- |
| Minh | Tự tin dùng `neutral` và nâng cằm, bất bình / tranh luận / phản bác dùng `angry` hoặc `gritted_defiant`, giảng luật dùng `cold_pro` với ánh mắt ổn định, hét dùng `angry` và `talk_a`, giật mình dùng `surprised`, bối rối dùng `awkward_sweat`, cố bình tĩnh dùng `soft_smile`, trịnh trọng dùng `cold_pro`, ngượng dùng `worried_soft`, cứng họng dùng `speechless`. |
| Hùng | Đắc ý / giễu / thán phục giả dùng `smug` với lông mày bất đối xứng. Giả ngạc nhiên dùng `surprised`, hoài nghi dùng `suspicious`, cắt lời dùng `squint` và `talk_a`, cười dùng `laugh`. |
| Tuấn | Chăm chú dùng `neutral`, buộc tội dùng `angry`, sốt ruột dùng `cold_pro` hoặc `squint`, đắc thắng dùng `excited_gossip`, trêu dùng `smug`, hào hứng dùng `happy_bright`, hoài niệm dùng `dreamy`, cười dùng `laugh`, cứng họng dùng `speechless`. |
| Lực | `sleepy_heavy` cho trạng thái buồn ngủ, `gentle_patient` cho đồng tình. Gật đầu dùng nhịp nhỏ của `headPitchOffset` trên pose ngồi. |
| Chú Bảy | `neutral`, `surprised`, `neutral` với lệch mày khi tò mò, `suspicious` khi băn khoăn, `tired_monday` và `mouthOverride='neutral'` cho nét tỉnh bơ. |

- **Có sẵn:** `sit_low_stool`, `point_forward`, `table_slap_raise` / `table_slap_down`, `hand_on_chest`, `squat`, `idle` và chu kỳ đi bộ `computeLocomotionPose`. Có thể đồng bộ pha bước với quãng đường. Pose ngồi kết hợp preset `laugh` cho nét cười.
- **Tổ hợp theo đạo cụ:** Các khe `customSlots` và grip mode dùng cho điện thoại, ly, sổ, chổi và tiền. Dùng world IK và anchor của prop cho lúc đưa điện thoại lên, đặt ly hoặc tiền, và chạm mặt bàn. Khăn cổ có vị trí mặc và cầm hai tay. Pha chỉnh khăn một tay cần thiết lập tiếp xúc tại cổ theo shot.
- **Chuyển động cần phối hợp:** Đứng dậy từ ghế thấp dùng các pose trung gian với chân trụ world IK. Đập bàn cần khớp thời điểm bàn tay tiếp xúc tabletop. Cúi xem dùng nghiêng thân và hạ hông có chân trụ. Nếu lặp lại ở các tập sau, có thể thêm bộ điều khiển dùng chung cho chuyển tư thế ngồi–đứng có chân trụ, và thao tác bàn tay chuyển từ cầm sang đặt prop.
- **Phương án thay thế:** Kit có mũ cối và áo cổ bẻ. Bản khảo cổ dùng mũ cối màu kaki và giữ khăn đỏ của Minh.

S01–S54 vẫn dùng cảnh rộng tĩnh trong tập chính. Các minh họa, chổi và bụi, tờ tiền, góc quay cận và dàn cảnh hành động còn ở trang duyệt để triển khai theo các prompt sau.
