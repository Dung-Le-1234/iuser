/**
 * iUser - Toàn bộ công thức chủ đề Học Tập (6 công cụ)
 * Hỗ trợ chọn cơ chế thang điểm 10 hoặc thang điểm 4.
 */

function convert10To4(score10) {
  if (score10 >= 8.5)
    return {
      gpa4: 4.0,
      letter: "A",
      rank: "Giỏi / Xuất sắc",
      range10: "8,5 – 10",
    };
  if (score10 >= 8.0)
    return { gpa4: 3.5, letter: "B+", rank: "Khá giỏi", range10: "8,0 – 8,4" };
  if (score10 >= 7.0)
    return { gpa4: 3.0, letter: "B", rank: "Khá", range10: "7,0 – 7,9" };
  if (score10 >= 6.5)
    return {
      gpa4: 2.5,
      letter: "C+",
      rank: "Trung bình khá",
      range10: "6,5 – 6,9",
    };
  if (score10 >= 5.5)
    return { gpa4: 2.0, letter: "C", rank: "Trung bình", range10: "5,5 – 6,4" };
  if (score10 >= 5.0)
    return {
      gpa4: 1.5,
      letter: "D+",
      rank: "Trung bình yếu",
      range10: "5,0 – 5,4",
    };
  if (score10 >= 4.0)
    return {
      gpa4: 1.0,
      letter: "D",
      rank: "Đạt tối thiểu",
      range10: "4,0 – 4,9",
    };
  return {
    gpa4: 0.0,
    letter: "F",
    rank: "Không đạt (Học lại)",
    range10: "< 4,0",
  };
}

function convert4ToLetter(score4) {
  if (score4 >= 3.8)
    return {
      gpa4: 4.0,
      letter: "A",
      rank: "Giỏi / Xuất sắc",
      range10: "8,5 – 10",
    };
  if (score4 >= 3.3)
    return { gpa4: 3.5, letter: "B+", rank: "Khá giỏi", range10: "8,0 – 8,4" };
  if (score4 >= 2.8)
    return { gpa4: 3.0, letter: "B", rank: "Khá", range10: "7,0 – 7,9" };
  if (score4 >= 2.3)
    return {
      gpa4: 2.5,
      letter: "C+",
      rank: "Trung bình khá",
      range10: "6,5 – 6,9",
    };
  if (score4 >= 1.8)
    return { gpa4: 2.0, letter: "C", rank: "Trung bình", range10: "5,5 – 6,4" };
  if (score4 >= 1.3)
    return {
      gpa4: 1.5,
      letter: "D+",
      rank: "Trung bình yếu",
      range10: "5,0 – 5,4",
    };
  if (score4 >= 1.0)
    return {
      gpa4: 1.0,
      letter: "D",
      rank: "Đạt tối thiểu",
      range10: "4,0 – 4,9",
    };
  return {
    gpa4: 0.0,
    letter: "F",
    rank: "Không đạt (Học lại)",
    range10: "< 4,0",
  };
}

const HOCTAP_CONFIG = {
  title: "Học Tập",
  subtitle:
    "Tính điểm GPA tích lũy, điểm thi cần đạt, kế hoạch ôn thi và giá trị thực giờ làm thêm.",
  disclaimer:
    "Lưu ý quan trọng: Bạn cần đối chiếu và so sánh kết quả với quy chế đánh giá, cách làm tròn và bảng quy đổi điểm chính thức tại trường của bạn (vì mỗi trường có thể áp dụng khung quy đổi riêng).",
  tools: {
    "tinh-gpa": {
      id: "tinh-gpa",
      title: "Tính điểm trung bình tích lũy (GPA)",
      shortDesc:
        "Chọn cơ chế thang điểm 10 hoặc 4, nhập số tín chỉ và điểm từng môn để tính GPA.",
      fields: [
        {
          name: "scale",
          label: "Cơ chế thang điểm bạn đang nhập",
          type: "select",
          defaultValue: "10",
          options: [
            {
              value: "10",
              label: "Thang điểm 10 (tính hệ 10 & quy đổi sang hệ 4)",
            },
            {
              value: "4",
              label: "Thang điểm 4 (nhập trực tiếp điểm hệ 4: 0 – 4.0)",
            },
          ],
        },
      ],
      rowsConfig: {
        addLabel: "Thêm môn học",
        columns: [
          { key: "name", placeholder: "Tên môn (tùy chọn)", numeric: false },
          { key: "credits", placeholder: "Số tín chỉ", numeric: true },
          {
            key: "score",
            placeholder: "Điểm số (hệ 10 hoặc 4)",
            numeric: true,
          },
        ],
        defaultRows: [
          { name: "Lập trình cơ bản", credits: "3", score: "8.6" },
          { name: "Cấu trúc dữ liệu", credits: "4", score: "7.8" },
          { name: "Tiếng Anh chuyên ngành", credits: "3", score: "8.2" },
        ],
      },
      calculate(v) {
        const isScale4 = v.scale === "4";
        const maxScale = isScale4 ? 4 : 10;
        const rows = v.rows || [];

        let totalCredits = 0;
        let sumRaw = 0;
        let sumConverted4 = 0;
        let weakestHeavy = null;
        let hasOutOfRange = false;

        rows.forEach((r, idx) => {
          const c = Math.max(0, r.credits || 0);
          const rawScore = r.score || 0;
          if (rawScore > maxScale) hasOutOfRange = true;
          const s = Math.min(maxScale, Math.max(0, rawScore));

          if (c > 0) {
            totalCredits += c;
            sumRaw += s * c;

            const g4 = isScale4 ? s : convert10To4(s).gpa4;
            sumConverted4 += g4 * c;

            const threshold = isScale4 ? 3.2 : 8.0;
            if (
              s < threshold &&
              (!weakestHeavy ||
                (maxScale - s) * c >
                  (maxScale - weakestHeavy.s) * weakestHeavy.c)
            ) {
              weakestHeavy = { name: r.name || `Môn thứ ${idx + 1}`, c, s };
            }
          }
        });

        const avgRaw = totalCredits > 0 ? sumRaw / totalCredits : 0;
        const gpa4 = totalCredits > 0 ? sumConverted4 / totalCredits : 0;
        const rankLabel =
          gpa4 >= 3.6
            ? "Xuất sắc"
            : gpa4 >= 3.2
              ? "Giỏi"
              : gpa4 >= 2.5
                ? "Khá"
                : gpa4 >= 2.0
                  ? "Trung bình"
                  : "Yếu / Cảnh báo";

        const advice = [];
        if (hasOutOfRange) {
          advice.push(
            `Có môn đang nhập điểm lớn hơn ${maxScale} (đang bị giới hạn về tối đa ${maxScale}). Nếu bạn nhập điểm hệ 10, hãy chọn lại cơ chế "Thang điểm 10" ở ô phía trên.`,
          );
        }
        if (weakestHeavy) {
          advice.push(
            `Môn "${weakestHeavy.name}" (${weakestHeavy.c} tín chỉ, điểm ${weakestHeavy.s}) đang kéo điểm trung bình xuống nhiều nhất; ưu tiên cải thiện các học phần 3–4 tín chỉ sẽ giúp nâng GPA nhanh nhất.`,
          );
        } else {
          advice.push(
            "Các học phần đã nhập đều đạt mức điểm tốt; hãy duy trì điểm quá trình cao ở các môn 3–4 tín chỉ tiếp theo.",
          );
        }
        advice.push(
          "Bắt buộc đối chiếu lại quy định của trường bạn: một số trường không dùng bậc điểm cộng (B+, C+, D+), có cách làm tròn riêng hoặc không tính môn Giáo dục thể chất / Quốc phòng vào GPA.",
        );

        if (isScale4) {
          return {
            mainLabel: "Điểm trung bình tích lũy (GPA hệ 4)",
            mainValue: `${iUser.formatNumber(gpa4, 2)} / 4.00`,
            breakdown: [
              { label: "Cơ chế đang áp dụng", value: "Thang điểm 4 trực tiếp" },
              {
                label: "Tổng số tín chỉ đã tính",
                value: `${totalCredits} tín chỉ`,
              },
              { label: "Xếp loại tham chiếu", value: rankLabel },
            ],
            note: "Lưu ý: Cần đối chiếu cách làm tròn và danh mục môn tính GPA theo quy chế đào tạo tại trường của bạn.",
            warn: gpa4 < 2.0 || hasOutOfRange,
            advice,
          };
        }

        return {
          mainLabel: "Điểm trung bình tích lũy (Hệ 10 & Quy đổi Hệ 4)",
          mainValue: `${iUser.formatNumber(avgRaw, 2)} / 10  •  ${iUser.formatNumber(gpa4, 2)} / 4.00`,
          breakdown: [
            {
              label: "GPA hệ 10",
              value: `${iUser.formatNumber(avgRaw, 2)} / 10`,
            },
            {
              label: "GPA quy đổi hệ 4",
              value: `${iUser.formatNumber(gpa4, 2)} / 4.00`,
            },
            { label: "Xếp loại tham chiếu (hệ 4)", value: rankLabel },
          ],
          note: "Lưu ý: Bảng quy đổi hệ 10 → hệ 4 dùng khung chuẩn phổ biến; hãy đối chiếu lại với quy định đánh giá ở trường của bạn.",
          warn: gpa4 < 2.0 || hasOutOfRange,
          advice,
        };
      },
      understand: [
        "Môn có số tín chỉ cao (3–4 tín chỉ) tác động mạnh hơn hẳn đến GPA so với môn 1–2 tín chỉ.",
        "Mỗi cơ sở đào tạo có thể quy định mức quy đổi điểm chữ (ví dụ mốc 8,4 hay 8,5 đạt điểm A) và quy tắc làm tròn khác nhau — bạn cần đối chiếu quy chế của trường mình.",
      ],
      source:
        "Quy chế đào tạo trình độ đại học theo hệ thống tín chỉ (tham chiếu khung Bộ GD&ĐT)",
      checkedDate: "11/12/2026",
    },

    "gpa-muc-tieu": {
      id: "gpa-muc-tieu",
      title: "Tính GPA cần đạt ở các kỳ còn lại",
      shortDesc:
        "Chọn thang điểm 4 hoặc 10 để biết mức điểm trung bình tối thiểu cần đạt cho số tín chỉ còn lại.",
      fields: [
        {
          name: "scale",
          label: "Cơ chế thang điểm áp dụng",
          type: "select",
          defaultValue: "4",
          options: [
            { value: "4", label: "Thang điểm 4 (0,00 – 4,00)" },
            { value: "10", label: "Thang điểm 10 (0,00 – 10,00)" },
          ],
        },
        {
          name: "currentGpa",
          label: "GPA tích lũy hiện tại",
          defaultValue: "2.85",
        },
        {
          name: "earnedCredits",
          label: "Số tín chỉ đã tích lũy",
          defaultValue: "80",
        },
        {
          name: "totalCredits",
          label: "Tổng số tín chỉ toàn khóa",
          defaultValue: "130",
        },
        {
          name: "targetGpa",
          label: "GPA mục tiêu khi tốt nghiệp",
          defaultValue: "3.20",
        },
      ],
      calculate(v) {
        const isScale10 = v.scale === "10";
        const maxScale = isScale10 ? 10 : 4;
        const scaleLabel = isScale10 ? "10" : "4.00";

        const curGpa = Math.max(0, v.currentGpa);
        const earned = Math.max(0, v.earnedCredits);
        const total = Math.max(earned + 1, v.totalCredits);
        const target = Math.max(0, v.targetGpa);

        const remaining = total - earned;
        const neededAvg = (target * total - curGpa * earned) / remaining;
        const outOfRange = curGpa > maxScale || target > maxScale;
        const highThreshold = isScale10 ? 9.0 : 3.6;
        const warn = outOfRange || neededAvg > highThreshold;

        const advice = [];
        if (outOfRange) {
          advice.push(
            `Giá trị nhập vào đang vượt quá thang điểm ${maxScale}. Hãy kiểm tra lại số điểm hoặc đổi sang cơ chế thang điểm phù hợp.`,
          );
        } else if (neededAvg > maxScale) {
          advice.push(
            `Mức cần đạt (${iUser.formatNumber(neededAvg, 2)}/${scaleLabel}) vượt quá điểm tối đa nên không thể đạt nếu chỉ học các môn mới.`,
          );
          advice.push(
            "Hãy rà soát bảng điểm và đăng ký học cải thiện các môn 3–4 tín chỉ đang bị điểm thấp ở các kỳ trước để kéo tổng điểm lên.",
          );
        } else if (neededAvg > highThreshold) {
          advice.push(
            `Mức cần đạt ${iUser.formatNumber(neededAvg, 2)}/${scaleLabel} rất sát điểm trần, đòi hỏi hầu hết các học phần còn lại phải đạt điểm A / Xuất sắc.`,
          );
          advice.push(
            "Ưu tiên dồn thời gian cho các môn 3–4 tín chỉ và chủ động làm bài tập cộng điểm để tối đa hóa điểm thành phần.",
          );
        } else {
          advice.push(
            `Mục tiêu ${iUser.formatNumber(Math.max(0, neededAvg), 2)}/${scaleLabel} cho ${remaining} tín chỉ còn lại hoàn toàn khả thi nếu duy trì đều điểm quá trình.`,
          );
        }

        advice.push(
          "Cần đối chiếu quy định xét hạng tốt nghiệp của trường bạn (nhiều trường quy định hạ 1 bậc bằng tốt nghiệp nếu số tín chỉ học lại vượt quá 5% tổng tín chỉ toàn khóa).",
        );

        return {
          mainLabel: `GPA trung bình cần đạt cho ${remaining} tín chỉ còn lại (thang ${maxScale})`,
          mainValue:
            neededAvg <= 0
              ? "Đã vượt mục tiêu"
              : `${iUser.formatNumber(neededAvg, 2)} / ${scaleLabel}`,
          breakdown: [
            { label: "Số tín chỉ còn lại", value: `${remaining} tín chỉ` },
            {
              label: "Tổng điểm tích lũy hiện tại",
              value: iUser.formatNumber(curGpa * earned, 1),
            },
            {
              label: "Tổng điểm mục tiêu cần đạt",
              value: iUser.formatNumber(target * total, 1),
            },
          ],
          note: isScale10
            ? "Tham chiếu phổ biến thang 10: Khá từ 7,00 • Giỏi từ 8,00 • Xuất sắc từ 9,00 (đối chiếu lại quy định trường bạn)."
            : "Tham chiếu phổ biến thang 4: Khá từ 2,50 • Giỏi từ 3,20 • Xuất sắc từ 3,60 (đối chiếu lại quy định trường bạn).",
          warn,
          advice,
        };
      },
      understand: [
        "Giúp bạn đặt mục tiêu thực tế ngay từ năm 2 hoặc năm 3 thay vì đợi tới học kỳ cuối.",
        "Ngưỡng xếp loại bằng tốt nghiệp và điều kiện hạ bậc bằng cần đối chiếu theo quy chế đào tạo riêng của trường bạn.",
      ],
      source: "Công thức trung bình gia quyền tín chỉ tích lũy",
      checkedDate: "11/12/2026",
    },

    "diem-thi-cuoi-ky": {
      id: "diem-thi-cuoi-ky",
      title: "Tính điểm thi cuối kỳ cần đạt",
      shortDesc:
        "Chọn thang điểm 10 hoặc 4 để tính điểm bài thi cuối kỳ tối thiểu cần đạt.",
      fields: [
        {
          name: "scale",
          label: "Cơ chế thang điểm môn học",
          type: "select",
          defaultValue: "10",
          options: [
            { value: "10", label: "Thang điểm 10 (0 – 10)" },
            { value: "4", label: "Thang điểm 4 (0 – 4.0)" },
          ],
        },
        {
          name: "processScore",
          label: "Điểm quá trình / giữa kỳ hiện có",
          defaultValue: "7.5",
        },
        {
          name: "processWeight",
          label: "Trọng số điểm quá trình (%)",
          defaultValue: "40",
        },
        {
          name: "finalWeight",
          label: "Trọng số điểm thi cuối kỳ (%)",
          defaultValue: "60",
        },
        {
          name: "targetScore",
          label: "Điểm tổng kết môn mong muốn",
          defaultValue: "8.0",
        },
      ],
      calculate(v) {
        const isScale4 = v.scale === "4";
        const maxScale = isScale4 ? 4 : 10;
        const w1 = Math.max(0, v.processWeight) / 100;
        const w2 = Math.max(0.01, v.finalWeight) / 100;
        const needed = (v.targetScore - v.processScore * w1) / w2;
        const outOfRange =
          v.processScore > maxScale || v.targetScore > maxScale;
        const warn = outOfRange || needed > maxScale * 0.85;

        const advice = [];
        if (outOfRange) {
          advice.push(
            `Điểm nhập vào đang lớn hơn thang điểm ${maxScale}. Hãy sửa lại số điểm hoặc đổi cơ chế thang điểm ở ô trên.`,
          );
        } else if (needed > maxScale) {
          advice.push(
            `Điểm cần đạt (${iUser.formatNumber(needed, 2)}/${maxScale}) vượt quá điểm tối đa nên không thể đạt mức tổng kết ${v.targetScore} với điểm quá trình hiện có.`,
          );
          advice.push(
            "Hãy điều chỉnh mức mục tiêu tổng kết xuống một bậc để phân bổ hợp lý thời gian ôn thi cho các môn khác.",
          );
        } else if (needed >= maxScale * 0.85) {
          advice.push(
            `Mức ${iUser.formatNumber(needed, 2)}/${maxScale} đòi hỏi bài thi cuối kỳ gần như không được sai các câu cơ bản và trung bình.`,
          );
          advice.push(
            "Ưu tiên giải trọn vẹn đề thi các học kỳ trước và kiểm tra kỹ lại bài trước khi nộp.",
          );
        } else {
          advice.push(
            `Bạn cần đạt tối thiểu ${iUser.formatNumber(Math.max(0, needed), 2)}/${maxScale} ở bài thi cuối kỳ; hãy ôn chắc các dạng bài trọng tâm trong đề cương.`,
          );
        }

        advice.push(
          "Bắt buộc đối chiếu đề cương học phần và quy định của trường bạn về ngưỡng điểm liệt bài thi cuối kỳ (ví dụ dưới 3,0 hoặc 4,0 trên thang 10 vẫn bị đánh trượt dù điểm quá trình cao) và quy tắc làm tròn điểm.",
        );

        return {
          mainLabel: `Điểm thi cuối kỳ tối thiểu cần đạt (thang ${maxScale})`,
          mainValue:
            needed <= 0
              ? `0 / ${maxScale} (đã đủ điểm)`
              : `${iUser.formatNumber(needed, 2)} / ${maxScale}`,
          breakdown: [
            {
              label: "Điểm đã có từ quá trình",
              value: `${iUser.formatNumber(v.processScore * w1, 2)} điểm`,
            },
            {
              label: "Tổng trọng số đang nhập",
              value: `${Math.round((w1 + w2) * 100)}%`,
            },
          ],
          note: "Lưu ý: Đối chiếu quy định điểm liệt cuối kỳ và cách làm tròn điểm tổng kết theo quy chế trường bạn.",
          warn,
          advice,
        };
      },
      understand: [
        "Giúp phân bổ thời gian ôn thi hợp lý giữa các môn học trong tuần thi.",
        "Mỗi trường và từng bộ môn có quy định riêng về điểm liệt thi cuối kỳ và làm tròn số thập phân.",
      ],
      source: "Công thức tính điểm học phần theo trọng số thành phần",
      checkedDate: "11/12/2026",
    },

    "quy-doi-diem": {
      id: "quy-doi-diem",
      title: "Quy đổi điểm hệ 10 ↔ điểm chữ & hệ 4",
      shortDesc:
        "Tra cứu điểm chữ, thang điểm 4 hoặc khoảng điểm hệ 10 theo khung tín chỉ phổ biến.",
      fields: [
        {
          name: "direction",
          label: "Chiều quy đổi",
          type: "select",
          defaultValue: "10to4",
          options: [
            { value: "10to4", label: "Từ điểm hệ 10 → Điểm chữ & Hệ 4" },
            {
              value: "4to10",
              label: "Từ điểm hệ 4 → Điểm chữ & Khoảng điểm hệ 10",
            },
          ],
        },
        { name: "score", label: "Điểm số cần quy đổi", defaultValue: "8.2" },
      ],
      calculate(v) {
        const is4To10 = v.direction === "4to10";
        const maxScale = is4To10 ? 4 : 10;
        const s = Math.min(maxScale, Math.max(0, v.score));
        const res = is4To10 ? convert4ToLetter(s) : convert10To4(s);

        const thresholds = [4.0, 5.0, 5.5, 6.5, 7.0, 8.0, 8.5];
        const nextCut = !is4To10
          ? thresholds.find((t) => t > s && t - s <= 0.3)
          : null;

        const advice = [];
        if (v.score > maxScale) {
          advice.push(
            `Điểm nhập vào vượt quá thang ${maxScale}; hãy đổi lại chiều quy đổi ở ô trên nếu bạn đang nhập hệ 10.`,
          );
        } else if (nextCut) {
          advice.push(
            `Điểm của bạn chỉ cách mốc nâng bậc ${iUser.formatNumber(nextCut, 1)} đúng ${iUser.formatNumber(nextCut - s, 2)} điểm (lên điểm ${convert10To4(nextCut).letter} = ${iUser.formatNumber(convert10To4(nextCut).gpa4, 1)}/4.0).`,
          );
        } else {
          advice.push(
            `Mức điểm này tương ứng hạng "${res.rank}" theo khung tín chỉ phổ biến.`,
          );
        }

        advice.push(
          "Bắt buộc đối chiếu bảng quy đổi chính thức trong sổ tay sinh viên của trường bạn (ví dụ một số trường quy định từ 9,0 mới đạt A+, hoặc chia thang bậc khác với khung chuẩn trên).",
        );

        return {
          mainLabel: "Kết quả quy đổi tham chiếu",
          mainValue: is4To10
            ? `Điểm ${res.letter} (Khoảng ${res.range10} hệ 10)`
            : `Điểm ${res.letter} (${iUser.formatNumber(res.gpa4, 1)} / 4.0)`,
          breakdown: [
            {
              label: "Điểm đã nhập",
              value: `${iUser.formatNumber(s, 2)} / ${maxScale}`,
            },
            { label: "Khoảng điểm hệ 10 tương ứng", value: res.range10 },
            { label: "Xếp loại học phần", value: res.rank },
          ],
          note: "Lưu ý: Mỗi trường đại học có thể ban hành bảng quy đổi điểm riêng — hãy đối chiếu quy định ở trường của bạn.",
          warn: v.score > maxScale || res.letter === "F",
          advice,
        };
      },
      understand: [
        "Ở khung phổ biến, điểm 8,4 và 8,5 chỉ chênh 0,1 ở hệ 10 nhưng chênh tới 0,5 điểm ở hệ 4 (3,5 so với 4,0).",
        "Bạn cần đối chiếu bảng quy đổi chính thức tại trường của mình vì một số trường áp dụng ngưỡng khác.",
      ],
      source:
        "Khung thang điểm chữ A–F đào tạo tín chỉ đại học (tham chiếu Bộ GD&ĐT)",
      checkedDate: "11/12/2026",
    },

    "gia-tri-gio-lam-them": {
      id: "gia-tri-gio-lam-them",
      title: "Tính giá trị thực một giờ làm thêm",
      shortDesc:
        "Tính thu nhập ròng mỗi giờ sau khi trừ tiền xăng, ăn uống phát sinh và thời gian di chuyển.",
      fields: [
        {
          name: "hourlyPay",
          label: "Lương thỏa thuận mỗi giờ làm (đ/giờ)",
          defaultValue: "25000",
        },
        {
          name: "shiftHours",
          label: "Số giờ làm mỗi ca (giờ)",
          defaultValue: "4",
        },
        {
          name: "commuteMins",
          label: "Tổng thời gian đi lại & chuẩn bị mỗi ca (phút)",
          defaultValue: "40",
        },
        {
          name: "extraCost",
          label: "Tiền xăng, gửi xe, ăn uống phát sinh mỗi ca (đ)",
          defaultValue: "20000",
        },
      ],
      calculate(v) {
        const grossShift = Math.max(0, v.hourlyPay) * Math.max(0, v.shiftHours);
        const netShift = grossShift - Math.max(0, v.extraCost);
        const totalHours = Math.max(
          0.1,
          v.shiftHours + Math.max(0, v.commuteMins) / 60,
        );
        const realHourly = netShift / totalHours;
        const retentionPct =
          v.hourlyPay > 0 ? (realHourly / v.hourlyPay) * 100 : 0;
        const warn = retentionPct < 70;

        const advice = warn
          ? [
              `Sau khi trừ chi phí phát sinh và thời gian đi lại, bạn chỉ thực nhận ${iUser.formatNumber(retentionPct, 0)}% mức lương thỏa thuận (${iUser.formatVND(realHourly)}/giờ).`,
              "Hãy ưu tiên tìm công việc ngay gần trường/khu trọ (giảm thời gian đi lại dưới 20 phút), làm gia sư hoặc nhận việc từ xa đúng chuyên ngành để tăng giá trị mỗi giờ.",
            ]
          : [
              `Tỷ lệ giữ lại thu nhập đạt ${iUser.formatNumber(retentionPct, 0)}% nhờ thời gian di chuyển và chi phí phụ thấp.`,
              "Giữ tổng thời gian làm thêm dưới 15–20 giờ/tuần để không làm sụt giảm GPA các môn chuyên ngành.",
            ];

        return {
          mainLabel: "Thu nhập ròng thực tế mỗi giờ bỏ ra",
          mainValue: `${iUser.formatVND(realHourly)} / giờ`,
          breakdown: [
            {
              label: "Tiền nhận được mỗi ca (chưa trừ phí)",
              value: iUser.formatVND(grossShift),
            },
            { label: "Tiền thực dư mỗi ca", value: iUser.formatVND(netShift) },
            {
              label: "Tổng thời gian thực tế cho 1 ca",
              value: `${iUser.formatNumber(totalHours, 2)} giờ`,
            },
          ],
          note: "Chênh lệch giữa lương danh nghĩa và thu nhập ròng cho thấy chi phí ẩn của việc đi làm xa.",
          warn,
          advice,
        };
      },
      understand: [
        "Giúp sinh viên cân nhắc xem công việc làm thêm có xứng đáng với quỹ thời gian học tập bị đánh đổi hay không.",
      ],
      source:
        "Phân tích chi phí cơ hội thời gian & thu nhập ròng (Net Effective Hourly Wage)",
      checkedDate: "11/12/2026",
    },

    "ke-hoach-on-thi": {
      id: "ke-hoach-on-thi",
      title: "Chia kế hoạch ôn thi theo ngày",
      shortDesc:
        "Chia đều số chương bài cần học vào quỹ ngày còn lại để tránh học dồn sát giờ thi.",
      fields: [
        {
          name: "totalUnits",
          label: "Tổng số chương / bài / đề cần ôn",
          defaultValue: "18",
        },
        {
          name: "daysLeft",
          label: "Số ngày còn lại đến ngày thi",
          defaultValue: "12",
        },
        {
          name: "bufferDays",
          label: "Số ngày cuối dành để tổng ôn / nghỉ ngơi",
          defaultValue: "2",
        },
        {
          name: "studyHours",
          label: "Số giờ tự học thực tế mỗi ngày",
          defaultValue: "3",
        },
      ],
      calculate(v) {
        const activeDays = Math.max(1, Math.round(v.daysLeft - v.bufferDays));
        const unitsPerDay = Math.max(0, v.totalUnits) / activeDays;
        const minsPerUnit =
          v.totalUnits > 0
            ? (activeDays * Math.max(0, v.studyHours) * 60) / v.totalUnits
            : 0;
        const warn = unitsPerDay > 3 || minsPerUnit < 45;

        const advice = warn
          ? [
              `Nhịp độ ${iUser.formatNumber(unitsPerDay, 1)} bài/ngày (chỉ ${Math.round(minsPerUnit)} phút/bài) khá dồn dập; hãy lọc ngay các chương chiếm tỷ trọng điểm cao trong đề cương để học trước.`,
              "Áp dụng phương pháp làm đề trước — hổng phần nào mở tài liệu xem lại ngay phần đó thay vì đọc lại giáo trình từ trang đầu.",
            ]
          : [
              `Mỗi bài có khoảng ${Math.round(minsPerUnit)} phút để học kỹ: chia thành các phiên 25 phút tập trung + 5 phút nghỉ mắt để giữ hiệu suất ghi nhớ.`,
              `Giữ trọn ${Math.max(0, v.bufferDays)} ngày cuối để làm đề tổng hợp bấm giờ và ngủ đủ giấc trước buổi thi.`,
            ];

        return {
          mainLabel: "Định mức cần hoàn thành mỗi ngày",
          mainValue: `${iUser.formatNumber(unitsPerDay, 1)} bài / ngày`,
          breakdown: [
            { label: "Số ngày học kiến thức mới", value: `${activeDays} ngày` },
            {
              label: "Thời lượng trung bình cho 1 bài",
              value: `${Math.round(minsPerUnit)} phút`,
            },
          ],
          note: `Dành trọn ${Math.max(0, v.bufferDays)} ngày cuối để làm đề tổng hợp và nghỉ ngơi.`,
          warn,
          advice,
        };
      },
      understand: [
        "Việc chừa sẵn ngày dự phòng giúp kế hoạch không bị vỡ nếu có một ngày bận đột xuất.",
      ],
      source:
        "Phương pháp phân bổ khối lượng học tập ngắt quãng (Spaced Study Planning)",
      checkedDate: "11/12/2026",
    },
  },
};

document.addEventListener("DOMContentLoaded", () => {
  iUser.initTopicPage(HOCTAP_CONFIG);
});
