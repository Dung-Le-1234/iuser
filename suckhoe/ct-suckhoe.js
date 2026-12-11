/**
 * iUser - Toàn bộ công thức chủ đề Sức Khỏe (5 công cụ)
 */

const SUCKHOE_CONFIG = {
  title: "Sức Khỏe",
  subtitle:
    "Kiểm tra các chỉ số sàng lọc cơ bản theo ngưỡng tham chiếu của tổ chức y tế uy tín.",
  disclaimer:
    "Lưu ý y tế: Các công cụ trên iUser chỉ cung cấp khoảng tham chiếu thống kê, không thay thế chẩn đoán hay chỉ định điều trị của bác sĩ.",
  tools: {
    bmi: {
      id: "bmi",
      title: "Kiểm tra chỉ số khối cơ thể (BMI)",
      shortDesc:
        "Tính chỉ số BMI từ chiều cao, cân nặng và đối chiếu cả chuẩn WHO quốc tế lẫn chuẩn châu Á.",
      fields: [
        { name: "heightCm", label: "Chiều cao (cm)", defaultValue: "168" },
        { name: "weightKg", label: "Cân nặng (kg)", defaultValue: "62" },
      ],
      calculate(v) {
        const h = Math.max(0.5, v.heightCm / 100);
        const w = Math.max(1, v.weightKg);
        const bmi = w / (h * h);
        const minIdeal = 18.5 * h * h;
        const maxIdeal = 22.9 * h * h;

        let whoAsia = "Bình thường (18,5 – 22,9)";
        let warn = false;
        let advice = [
          `Cân nặng của bạn đang nằm gọn trong vùng cân đối (${iUser.formatNumber(minIdeal, 1)} – ${iUser.formatNumber(maxIdeal, 1)} kg).`,
          "Duy trì tối thiểu 150 phút vận động vừa mỗi tuần (đi bộ nhanh, đạp xe, bơi) và đo thêm vòng eo để theo dõi mỡ nội tạng.",
        ];

        if (bmi < 18.5) {
          whoAsia = "Thiếu cân (< 18,5)";
          warn = true;
          advice = [
            `Bạn đang thấp hơn mức cân nặng tham chiếu tối thiểu khoảng ${iUser.formatNumber(minIdeal - w, 1)} kg.`,
            "Tăng thêm 300–500 kcal/ngày từ thực phẩm giàu đạm (trứng, cá, thịt nạc, đậu) và tinh bột nguyên cám, kết hợp tập kháng lực để tăng cơ.",
            "Nếu sụt cân nhanh trong 3–6 tháng gần đây mà không rõ nguyên nhân, bạn nên đi khám tổng quát.",
          ];
        } else if (bmi >= 25) {
          whoAsia = "Béo phì theo chuẩn châu Á (≥ 25,0)";
          warn = true;
          advice = [
            `Mục tiêu an toàn là giảm từ từ khoảng ${iUser.formatNumber(w - maxIdeal, 1)} kg với tốc độ 0,5 kg/tuần (giảm 400–500 kcal/ngày), tránh nhịn ăn cực đoan.`,
            "Cắt giảm đồ uống có đường, thức ăn chiên ngập dầu và ưu tiên ăn rau xanh, đạm nạc trước tinh bột trong mỗi bữa.",
            "Nên kiểm tra định kỳ đường huyết, mỡ máu và huyết áp nếu chỉ số BMI duy trì trên 25.",
          ];
        } else if (bmi >= 23) {
          whoAsia = "Thừa cân theo chuẩn châu Á (23,0 – 24,9)";
          warn = true;
          advice = [
            `Chỉ cần giảm nhẹ khoảng ${iUser.formatNumber(w - maxIdeal, 1)} kg là bạn sẽ trở về vùng cân đối chuẩn châu Á.`,
            "Giảm bớt 1 ly nước ngọt/trà sữa hoặc 1 bát cơm mỗi ngày kết hợp đi bộ nhanh 30–45 phút sẽ giúp hạ BMI bền vững.",
          ];
        }

        return {
          mainLabel: "Chỉ số BMI của bạn",
          mainValue: `${iUser.formatNumber(bmi, 1)} kg/m²`,
          breakdown: [
            { label: "Phân loại WHO Châu Á – TBD", value: whoAsia },
            {
              label: "Khoảng cân nặng tham chiếu",
              value: `${iUser.formatNumber(minIdeal, 1)} – ${iUser.formatNumber(maxIdeal, 1)} kg`,
            },
          ],
          note: "Theo chuẩn WHO quốc tế, ngưỡng bình thường là 18,5 – 24,9; riêng người trưởng thành châu Á thường dùng ngưỡng 18,5 – 22,9.",
          warn,
          advice,
        };
      },
      understand: [
        "BMI là chỉ số sàng lọc nhanh mối tương quan giữa cân nặng và chiều cao ở người trưởng thành.",
        "BMI KHÔNG phân biệt được khối lượng cơ bắp với mỡ thừa; không áp dụng cho phụ nữ mang thai, trẻ em đang lớn hoặc vận động viên tập tạ.",
      ],
      source:
        "Tổ chức Y tế Thế giới (WHO) & Khuyến nghị WHO Khu vực Tây Thái Bình Dương (WPRO)",
      checkedDate: "11/12/2026",
    },

    "bmr-tdee": {
      id: "bmr-tdee",
      title: "Tính nhu cầu năng lượng ngày (BMR & TDEE)",
      shortDesc:
        "Ước tính lượng calo cơ thể tiêu hao khi nghỉ ngơi (BMR) và cả ngày vận động (TDEE).",
      fields: [
        {
          name: "sex",
          label: "Giới tính sinh học",
          type: "select",
          defaultValue: "male",
          options: [
            { value: "male", label: "Nam" },
            { value: "female", label: "Nữ" },
          ],
        },
        { name: "age", label: "Tuổi (năm)", defaultValue: "25" },
        { name: "heightCm", label: "Chiều cao (cm)", defaultValue: "168" },
        { name: "weightKg", label: "Cân nặng (kg)", defaultValue: "62" },
        {
          name: "activity",
          label: "Mức độ vận động thực tế",
          type: "select",
          defaultValue: "1.375",
          options: [
            {
              value: "1.2",
              label: "Ít vận động (ngồi văn phòng, ít tập thể dục)",
            },
            { value: "1.375", label: "Vận động nhẹ (tập 1–3 buổi/tuần)" },
            { value: "1.55", label: "Vận động vừa (tập 3–5 buổi/tuần)" },
            { value: "1.725", label: "Vận động nhiều (tập 6–7 buổi/tuần)" },
          ],
        },
      ],
      calculate(v) {
        const w = Math.max(1, v.weightKg);
        const h = Math.max(50, v.heightCm);
        const a = Math.max(1, v.age);
        const factor = parseFloat(v.activity) || 1.2;

        const bmr =
          v.sex === "female"
            ? 10 * w + 6.25 * h - 5 * a - 161
            : 10 * w + 6.25 * h - 5 * a + 5;
        const tdee = bmr * factor;
        const safeCut = Math.max(bmr, tdee - 400);

        const advice = [
          `Để giữ cân: ăn quanh mức ${iUser.formatNumber(Math.round(tdee))} kcal/ngày. Để giảm mỡ an toàn: ăn khoảng ${iUser.formatNumber(Math.round(safeCut))} kcal/ngày. Để tăng cơ: ăn khoảng ${iUser.formatNumber(Math.round(tdee + 300))} kcal/ngày.`,
          `Không nên cắt giảm khẩu phần xuống dưới mức BMR (${iUser.formatNumber(Math.round(bmr))} kcal/ngày) trong thời gian dài vì dễ gây mệt mỏi và mất khối cơ.`,
        ];

        if (factor <= 1.2) {
          advice.push(
            "Vì bạn đang ở nhóm ít vận động, chỉ cần thêm 3 buổi đi bộ nhanh 30 phút/tuần cũng giúp tăng tiêu hao năng lượng và cải thiện tim mạch rõ rệt.",
          );
        } else {
          advice.push(
            "Theo dõi cân nặng trung bình mỗi sáng Chủ nhật trong 2–3 tuần để tinh chỉnh lượng ăn thực tế ±150 kcal cho khớp cơ thể.",
          );
        }

        return {
          mainLabel: "Tổng năng lượng tiêu hao mỗi ngày (TDEE)",
          mainValue: `${iUser.formatNumber(Math.round(tdee))} kcal / ngày`,
          breakdown: [
            {
              label: "Chuyển hóa cơ bản khi nghỉ (BMR)",
              value: `${iUser.formatNumber(Math.round(bmr))} kcal`,
            },
            {
              label: "Mức giảm cân chậm tham khảo",
              value: `${iUser.formatNumber(Math.round(safeCut))} kcal`,
            },
          ],
          note: "Chuyển hóa thực tế có thể dao động ±10% tùy tỷ lệ cơ bắp của từng người.",
          warn: false,
          advice,
        };
      },
      understand: [
        "BMR là năng lượng tối thiểu duy trì tim đập, hô hấp khi nằm nghỉ hoàn toàn; TDEE nhân thêm hệ số vận động hằng ngày.",
      ],
      source:
        "Phương trình Mifflin-St Jeor (1990) – Viện Dinh dưỡng & Hiệp hội Dinh dưỡng Hoa Kỳ (AND)",
      checkedDate: "11/12/2026",
    },

    "ty-le-eo-hong": {
      id: "ty-le-eo-hong",
      title: "Kiểm tra tỷ lệ vòng eo / hông (WHR) & eo / chiều cao",
      shortDesc:
        "Đánh giá phân bố mỡ vùng bụng bằng thước dây tại nhà theo ngưỡng tham chiếu WHO.",
      fields: [
        {
          name: "sex",
          label: "Giới tính sinh học",
          type: "select",
          defaultValue: "male",
          options: [
            { value: "male", label: "Nam" },
            { value: "female", label: "Nữ" },
          ],
        },
        {
          name: "waistCm",
          label: "Số đo vòng eo ngang rốn (cm)",
          defaultValue: "78",
        },
        {
          name: "hipCm",
          label: "Số đo vòng hông lớn nhất (cm)",
          defaultValue: "94",
        },
        { name: "heightCm", label: "Chiều cao (cm)", defaultValue: "168" },
      ],
      calculate(v) {
        const waist = Math.max(20, v.waistCm);
        const hip = Math.max(20, v.hipCm);
        const height = Math.max(50, v.heightCm);

        const whr = waist / hip;
        const whtr = waist / height;
        const limit = v.sex === "female" ? 0.85 : 0.9;
        const idealWaist = Math.floor(height * 0.5);
        const warn = whr >= limit || whtr >= 0.5;

        const advice = warn
          ? [
              `Vòng eo của bạn đang vượt ngưỡng tham chiếu béo bụng; mục tiêu thực tế là đưa vòng eo xuống dưới ${idealWaist} cm (nhỏ hơn một nửa chiều cao).`,
              "Mỡ bụng phản ứng nhạy nhất với việc giảm đường tinh luyện, hạn chế rượu bia, ngủ đủ 7–8 tiếng (giảm hormone căng thẳng cortisol) và tập cardio đều đặn.",
              "Đo lại vòng eo vào buổi sáng sau khi thức dậy mỗi 2 tuần một lần để thấy tiến triển rõ hơn so với cân nặng.",
            ]
          : [
              `Tỷ lệ vòng eo hiện tại nằm trong vùng an toàn; hãy duy trì vòng eo dưới ${idealWaist} cm để phòng ngừa mỡ nội tạng.`,
              "Đo vòng eo vào buổi sáng khi bụng rỗng, thở ra nhẹ nhàng và không hóp bụng để giữ kết quả đồng nhất giữa các lần đo.",
            ];

        return {
          mainLabel: "Tỷ lệ vòng eo / vòng hông (WHR)",
          mainValue: iUser.formatNumber(whr, 2),
          breakdown: [
            {
              label: `Ngưỡng tham chiếu WHO (${v.sex === "female" ? "Nữ" : "Nam"})`,
              value: `< ${iUser.formatNumber(limit, 2)}`,
            },
            {
              label: "Tỷ lệ vòng eo / chiều cao (WHtR)",
              value: `${iUser.formatNumber(whtr, 2)} (nên < 0,50)`,
            },
          ],
          note: warn
            ? "Số đo vòng eo đang vượt ngưỡng tham chiếu béo bụng."
            : "Tỷ lệ vòng eo đang nằm trong khoảng tham chiếu an toàn.",
          warn,
          advice,
        };
      },
      understand: [
        "Mỡ tích tụ quanh vùng bụng (mỡ nội tạng) liên quan chặt chẽ hơn tới nguy cơ tim mạch và tiểu đường so với cân nặng đơn thuần.",
      ],
      source:
        "Báo cáo chuyên gia về Chu vi vòng eo & Tỷ lệ eo-hông – Tổ chức Y tế Thế giới (WHO)",
      checkedDate: "11/12/2026",
    },

    "luong-nuoc-ngay": {
      id: "luong-nuoc-ngay",
      title: "Ước tính lượng nước uống tham khảo mỗi ngày",
      shortDesc:
        "Tính tổng lượng nước cần nạp theo cân nặng và thời gian vận động đổ mồ hôi.",
      fields: [
        {
          name: "weightKg",
          label: "Cân nặng hiện tại (kg)",
          defaultValue: "60",
        },
        {
          name: "exerciseMins",
          label: "Thời gian tập thể dục / vận động nặng mỗi ngày (phút)",
          defaultValue: "30",
        },
      ],
      calculate(v) {
        const baseLiters = Math.max(1, v.weightKg) * 0.033;
        const extraLiters = (Math.max(0, v.exerciseMins) / 30) * 0.35;
        const total = baseLiters + extraLiters;
        const cups = Math.round((total * 1000) / 250);

        const advice = [
          `Lượng nước này tương đương khoảng ${cups} cốc (loại 250 ml) rải đều từ sáng đến tối, trong đó khoảng 20% đến từ canh, rau củ và trái cây trong bữa ăn.`,
          "Uống 1 cốc ngay sau khi thức dậy, uống từng ngụm nhỏ xuyên suốt ngày làm việc (đặc biệt khi ngồi phòng điều hòa khô) và hạn chế uống quá nhiều sát giờ ngủ.",
          "Quan sát màu nước tiểu: màu vàng nhạt như nước chanh loãng cho thấy cơ thể đang đủ nước.",
        ];

        return {
          mainLabel: "Tổng lượng nước tham khảo mỗi ngày",
          mainValue: `${iUser.formatNumber(total, 1)} lít / ngày`,
          breakdown: [
            {
              label: "Nhu cầu cơ bản theo cân nặng",
              value: `${iUser.formatNumber(baseLiters, 1)} lít`,
            },
            {
              label: "Bù thêm khi vận động",
              value: `${iUser.formatNumber(extraLiters, 1)} lít`,
            },
          ],
          note: "Người có bệnh lý suy tim hoặc bệnh thận cần tuân thủ lượng nước do bác sĩ chỉ định.",
          warn: false,
          advice,
        };
      },
      understand: [
        "Nhu cầu nước thực tế thay đổi theo thời tiết nóng ẩm, điều hòa khô và mức độ vận động.",
      ],
      source:
        "Khuyến nghị nhu cầu nước tham chiếu – Cơ quan An toàn Thực phẩm Châu Âu (EFSA)",
      checkedDate: "11/12/2026",
    },

    "chu-ky-giac-ngu": {
      id: "chu-ky-giac-ngu",
      title: "Tính khung giờ đi ngủ theo chu kỳ 90 phút",
      shortDesc:
        "Tìm giờ lên giường phù hợp với giờ thức dậy để tránh thức giấc giữa giấc ngủ sâu.",
      fields: [
        {
          name: "wakeTime",
          label: "Giờ bạn cần thức dậy sáng hôm sau",
          type: "time",
          defaultValue: "06:30",
        },
        {
          name: "fallAsleepMins",
          label: "Thời gian trung bình để chìm vào giấc ngủ (phút)",
          defaultValue: "15",
        },
      ],
      calculate(v) {
        const [hh, mm] = (v.wakeTime || "06:30").split(":").map(Number);
        const wakeTotalMins = (hh || 0) * 60 + (mm || 0);
        const offset = Math.max(0, v.fallAsleepMins);

        const formatTime = (totalMins) => {
          const normalized = ((totalMins % 1440) + 1440) % 1440;
          const h = String(Math.floor(normalized / 60)).padStart(2, "0");
          const m = String(normalized % 60).padStart(2, "0");
          return `${h}:${m}`;
        };

        const c6 = formatTime(wakeTotalMins - 6 * 90 - offset);
        const c5 = formatTime(wakeTotalMins - 5 * 90 - offset);
        const c4 = formatTime(wakeTotalMins - 4 * 90 - offset);

        const advice = [
          `Khung giờ lý tưởng nhất để lên giường cho giờ dậy ${v.wakeTime || "06:30"} là ${c5} (đủ 5 chu kỳ = 7,5 tiếng ngủ) hoặc ${c6} (6 chu kỳ = 9 tiếng).`,
          "Ngừng lướt điện thoại và giảm ánh sáng mạnh khoảng 30 phút trước giờ đi ngủ để cơ thể tiết melatonin tự nhiên.",
          `Cố gắng giữ cố định giờ thức dậy ${v.wakeTime || "06:30"} mỗi ngày (kể cả cuối tuần lệch không quá 1 tiếng) để đồng hồ sinh học ổn định.`,
        ];

        return {
          mainLabel: "Khung giờ đi ngủ khuyến nghị (5 chu kỳ = 7,5 tiếng ngủ)",
          mainValue: c5,
          breakdown: [
            { label: "Ngủ đủ 6 chu kỳ (9 tiếng)", value: c6 },
            { label: "Ngủ 5 chu kỳ (7,5 tiếng)", value: c5 },
            { label: "Tối thiểu 4 chu kỳ (6 tiếng)", value: c4 },
          ],
          note: "Thức dậy vào cuối một chu kỳ ngủ 90 phút thường giúp đầu óc tỉnh táo hơn.",
          warn: false,
          advice,
        };
      },
      understand: [
        "Độ dài chu kỳ giấc ngủ trung bình khoảng 90 phút nhưng có thể dao động từ 80–110 phút tùy cơ địa mỗi người.",
      ],
      source:
        "Sinh lý học chu kỳ giấc ngủ NREM–REM – Tổ chức Giấc ngủ Hoa Kỳ (NSF)",
      checkedDate: "11/12/2026",
    },
  },
};

document.addEventListener("DOMContentLoaded", () => {
  iUser.initTopicPage(SUCKHOE_CONFIG);
});
