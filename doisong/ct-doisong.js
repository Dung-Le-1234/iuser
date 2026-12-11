/**
 * iUser - Toàn bộ công thức chủ đề Đời Sống (9 công cụ)
 */

const DOISONG_CONFIG = {
  title: "Đời Sống",
  subtitle:
    "Tính tiền điện, tiền nước, chi phí đi lại, chia tiền nhóm và các con số kinh tế hằng ngày.",
  disclaimer:
    "Lưu ý: Các biểu giá điện, nước, nhiên liệu được mở sẵn ô nhập để bạn điền đúng đơn giá thực tế tại nơi ở của mình.",
  tools: {
    "tien-dien": {
      id: "tien-dien",
      title: "Tính tiền điện sinh hoạt",
      shortDesc:
        "Tính hóa đơn điện theo 6 bậc thang hoặc giá điện phòng trọ cố định do bạn tự nhập.",
      fields: [
        {
          name: "kwh",
          label: "Số điện tiêu thụ trong tháng (kWh)",
          defaultValue: "280",
        },
        {
          name: "roomFixedPrice",
          label:
            "Giá điện khoán phòng trọ (đ/kWh — để 0 nếu tính theo 6 bậc EVN)",
          defaultValue: "0",
        },
        { name: "vatPct", label: "Thuế GTGT / VAT (%)", defaultValue: "8" },
      ],
      customFields: [
        { name: "p1", label: "Bậc 1: 0–50 kWh (đ/kWh)", defaultValue: "1893" },
        {
          name: "p2",
          label: "Bậc 2: 51–100 kWh (đ/kWh)",
          defaultValue: "1956",
        },
        {
          name: "p3",
          label: "Bậc 3: 101–200 kWh (đ/kWh)",
          defaultValue: "2271",
        },
        {
          name: "p4",
          label: "Bậc 4: 201–300 kWh (đ/kWh)",
          defaultValue: "2860",
        },
        {
          name: "p5",
          label: "Bậc 5: 301–400 kWh (đ/kWh)",
          defaultValue: "3197",
        },
        {
          name: "p6",
          label: "Bậc 6: Trên 400 kWh (đ/kWh)",
          defaultValue: "3302",
        },
      ],
      calculate(v) {
        const kwh = Math.max(0, v.kwh);
        const vatRate = Math.max(0, v.vatPct) / 100;

        if (v.roomFixedPrice > 0) {
          const total = kwh * v.roomFixedPrice;
          const warn = v.roomFixedPrice > 3500;
          return {
            mainLabel: "Tổng tiền điện phải trả (giá khoán)",
            mainValue: iUser.formatVND(total),
            breakdown: [
              {
                label: "Sản lượng tiêu thụ",
                value: `${iUser.formatNumber(kwh)} kWh`,
              },
              {
                label: "Đơn giá áp dụng",
                value: `${iUser.formatVND(v.roomFixedPrice)} / kWh`,
              },
            ],
            note: "Tính theo đơn giá khoán trực tiếp bạn nhập (không cộng thêm VAT).",
            warn,
            advice: warn
              ? [
                  `Đơn giá ${iUser.formatVND(v.roomFixedPrice)}/kWh đang cao hơn mức bậc 6 của EVN; nếu phòng đã đăng ký tạm trú đầy đủ, bạn có thể trao đổi với chủ trọ để áp dụng giá điện đúng định mức sinh hoạt.`,
                  "Đặt máy lạnh ở 26–27°C kèm quạt gió và hẹn giờ tắt trước khi thức dậy 1 tiếng có thể giảm 20–30% số kWh mỗi tháng.",
                ]
              : [
                  "Đơn giá điện phòng trọ hiện ở mức hợp lý so với mặt bằng chung.",
                  "Nên chụp lại chỉ số đồng hồ điện vào cùng một ngày mỗi tháng để tự đối chiếu hóa đơn.",
                ],
          };
        }

        const tiers = [
          { size: 50, price: Math.max(0, v.p1) },
          { size: 50, price: Math.max(0, v.p2) },
          { size: 100, price: Math.max(0, v.p3) },
          { size: 100, price: Math.max(0, v.p4) },
          { size: 100, price: Math.max(0, v.p5) },
          { size: Infinity, price: Math.max(0, v.p6) },
        ];

        let remaining = kwh;
        let subtotal = 0;
        for (const t of tiers) {
          if (remaining <= 0) break;
          const used = Math.min(remaining, t.size);
          subtotal += used * t.price;
          remaining -= used;
        }

        const vat = subtotal * vatRate;
        const total = subtotal + vat;
        const warn = kwh > 300;
        let advice = [
          "Sản lượng điện của gia đình đang nằm gọn ở các bậc giá thấp (bậc 1–3), đơn giá bình quân rất tiết kiệm.",
          "Tiếp tục duy trì thói quen tắt hẳn các thiết bị chờ (standby) khi ra khỏi nhà.",
        ];

        if (kwh > 400) {
          advice = [
            `Bạn đang có ${iUser.formatNumber(kwh - 400)} kWh bị tính ở bậc 6 (${iUser.formatVND(v.p6)}/kWh — cao gấp 1,7 lần bậc 1).`,
            "Nếu cắt giảm được 100 kWh ở vùng bậc 5–6 (bằng cách vệ sinh lưới lọc máy lạnh, đặt 26–27°C kèm quạt và không bật bình nóng lạnh 24/24), hóa đơn sẽ giảm ngay khoảng 350.000 đ/tháng.",
          ];
        } else if (kwh > 200) {
          advice = [
            `Có ${iUser.formatNumber(kwh - 200)} kWh đang rơi vào bậc 4–5; chỉ cần tiết kiệm thêm khoảng 15–20% điện năng là kéo được hóa đơn về vùng bậc 3.`,
            "Kiểm tra gioăng cao su tủ lạnh và tránh mở cửa tủ lạnh quá lâu trong giờ cao điểm nắng nóng.",
          ];
        }

        return {
          mainLabel: "Tổng tiền điện thanh toán (đã gồm VAT)",
          mainValue: iUser.formatVND(total),
          breakdown: [
            { label: "Tiền điện trước thuế", value: iUser.formatVND(subtotal) },
            { label: `Thuế VAT (${v.vatPct}%)`, value: iUser.formatVND(vat) },
            {
              label: "Đơn giá bình quân/kWh",
              value: kwh > 0 ? iUser.formatVND(total / kwh) : "0 đ",
            },
          ],
          note: "Bạn có thể sửa trực tiếp đơn giá 6 bậc bên trên khi EVN điều chỉnh biểu giá mới.",
          warn,
          advice,
        };
      },
      understand: [
        "Điện sinh hoạt tính lũy tiến theo từng bậc: dùng càng nhiều thì phần vượt ngưỡng chịu đơn giá càng cao.",
      ],
      source:
        "Biểu giá bán lẻ điện sinh hoạt 6 bậc – Tập đoàn Điện lực Việt Nam (EVN)",
      checkedDate: "11/12/2026",
    },

    "thiet-bi-ton-dien": {
      id: "thiet-bi-ton-dien",
      title: "Tính điện năng thiết bị tiêu thụ",
      shortDesc:
        "Ước tính tiền điện hằng tháng của máy lạnh, tủ lạnh, bếp từ theo công suất (Watt).",
      fields: [
        {
          name: "watt",
          label: "Công suất ghi trên thiết bị (Watt)",
          defaultValue: "1000",
        },
        {
          name: "hours",
          label: "Số giờ bật thực tế mỗi ngày (giờ)",
          defaultValue: "6",
        },
        {
          name: "days",
          label: "Số ngày sử dụng trong tháng",
          defaultValue: "30",
        },
        {
          name: "price",
          label: "Đơn giá điện thực tế của bạn (đ/kWh)",
          defaultValue: "2860",
        },
      ],
      calculate(v) {
        const dailyKwh = (Math.max(0, v.watt) * Math.max(0, v.hours)) / 1000;
        const monthlyKwh = dailyKwh * Math.max(0, v.days);
        const monthlyCost = monthlyKwh * Math.max(0, v.price);
        const warn = monthlyCost >= 350000;

        const advice = warn
          ? [
              `Riêng thiết bị này đang tiêu tốn ${iUser.formatVND(monthlyCost)}/tháng (${iUser.formatNumber(monthlyKwh, 0)} kWh). Chỉ cần giảm thời gian chạy tối đa 1,5 giờ/ngày sẽ tiết kiệm được khoảng ${iUser.formatVND(monthlyCost * 0.25)}/tháng.`,
              "Nếu là máy lạnh hoặc tủ lạnh Inverter, công suất tiêu thụ thực tế khi đủ độ lạnh chỉ bằng 50–70% công suất tối đa ghi trên nhãn.",
              "Vệ sinh lưới lọc bụi 3–4 tháng/lần giúp máy nén giải nhiệt nhanh và giảm 10–15% điện tiêu thụ.",
            ]
          : [
              `Chi phí vận hành thiết bị này ở mức thấp (${iUser.formatVND(monthlyCost)}/tháng), không phải nguyên nhân chính làm tăng hóa đơn điện.`,
              "Nếu muốn giảm tổng tiền điện nhà, bạn nên kiểm tra thêm máy lạnh, bình nóng lạnh và tủ lạnh đời cũ.",
            ];

        return {
          mainLabel: "Chi phí tiền điện thiết bị này mỗi tháng",
          mainValue: iUser.formatVND(monthlyCost),
          breakdown: [
            {
              label: "Điện tiêu thụ mỗi ngày",
              value: `${iUser.formatNumber(dailyKwh, 2)} kWh`,
            },
            {
              label: "Điện tiêu thụ cả tháng",
              value: `${iUser.formatNumber(monthlyKwh, 1)} kWh`,
            },
            {
              label: "Chi phí ước tính 1 năm",
              value: iUser.formatVND(monthlyCost * 12),
            },
          ],
          note: "1.000 Watt chạy liên tục trong 1 giờ tiêu thụ đúng 1 số điện (1 kWh).",
          warn,
          advice,
        };
      },
      understand: [
        "Công suất ghi trên nhãn là công suất tối đa; thiết bị có Inverter khi duy trì nhiệt độ ổn định sẽ ăn ít điện hơn.",
      ],
      source: "Công thức điện năng tiêu thụ A = P × t (kWh)",
      checkedDate: "11/12/2026",
    },

    "tien-nuoc": {
      id: "tien-nuoc",
      title: "Tính tiền nước sinh hoạt",
      shortDesc:
        "Tính hóa đơn nước theo số nhân khẩu định mức và đơn giá nước thực tế tại địa phương.",
      fields: [
        {
          name: "m3",
          label: "Số khối nước tiêu thụ trong tháng (m³)",
          defaultValue: "18",
        },
        {
          name: "people",
          label: "Số nhân khẩu đăng ký định mức",
          defaultValue: "4",
        },
      ],
      customFields: [
        {
          name: "quotaPerPerson",
          label: "Định mức bậc 1 mỗi người (m³/tháng)",
          defaultValue: "4",
        },
        {
          name: "price1",
          label: "Đơn giá trong định mức (đ/m³)",
          defaultValue: "6700",
        },
        {
          name: "price2",
          label: "Đơn giá vượt định mức (đ/m³)",
          defaultValue: "12900",
        },
        {
          name: "feePct",
          label: "VAT + Phí bảo vệ môi trường / thoát nước (%)",
          defaultValue: "15",
        },
      ],
      calculate(v) {
        const m3 = Math.max(0, v.m3);
        const quota = Math.max(0, v.people) * Math.max(0, v.quotaPerPerson);
        const vol1 = Math.min(m3, quota);
        const vol2 = Math.max(0, m3 - quota);

        const subtotal =
          vol1 * Math.max(0, v.price1) + vol2 * Math.max(0, v.price2);
        const fees = subtotal * (Math.max(0, v.feePct) / 100);
        const total = subtotal + fees;
        const warn = vol2 > 0;

        const advice = warn
          ? [
              `Bạn đang bị tính giá cao ở ${vol2} m³ vượt định mức. Nếu số người ở thực tế tại nhà nhiều hơn ${v.people} người, hãy làm thủ tục đăng ký bổ sung định mức nhân khẩu trên đồng hồ nước để giảm ngay đơn giá.`,
              "Nếu lượng nước tự nhiên tăng vọt mà thói quen sinh hoạt không đổi, hãy khóa hết vòi nước trong nhà và nhìn kim đồng hồ xem có quay không (thường do rò rỉ phao bồn cầu).",
            ]
          : [
              `Toàn bộ ${m3} m³ nước đều nằm trong định mức ưu đãi (${quota} m³/tháng), mức sử dụng rất hợp lý.`,
              "Tận dụng nước xả cuối của máy giặt để lau nhà hoặc tưới cây giúp tiết kiệm thêm 1–2 m³/tháng.",
            ];

        return {
          mainLabel: "Tổng tiền nước ước tính (gồm thuế & phí)",
          mainValue: iUser.formatVND(total),
          breakdown: [
            {
              label: `Trong định mức (${vol1} m³)`,
              value: iUser.formatVND(vol1 * v.price1),
            },
            {
              label: `Vượt định mức (${vol2} m³)`,
              value: iUser.formatVND(vol2 * v.price2),
            },
            {
              label: `Thuế & phí thoát nước (${v.feePct}%)`,
              value: iUser.formatVND(fees),
            },
          ],
          note: "Mỗi tỉnh/thành có biểu giá cấp nước riêng; bạn có thể sửa đơn giá khớp với hóa đơn tháng trước.",
          warn,
          advice,
        };
      },
      understand: [
        "Hóa đơn nước ngoài tiền nước sạch còn cộng thêm thuế GTGT và phí dịch vụ thoát nước / bảo vệ môi trường.",
      ],
      source:
        "Phương pháp tính giá nước sạch sinh hoạt theo định mức nhân khẩu",
      checkedDate: "11/12/2026",
    },

    "chi-phi-di-lai": {
      id: "chi-phi-di-lai",
      title: "Tính chi phí xăng / điện đi lại hằng tháng",
      shortDesc:
        "Tính tiền nhiên liệu theo quãng đường đi làm, đi học và mức tiêu hao thực tế của xe.",
      fields: [
        {
          name: "dailyKm",
          label: "Quãng đường đi lại mỗi ngày (km)",
          defaultValue: "25",
        },
        {
          name: "days",
          label: "Số ngày di chuyển trong tháng",
          defaultValue: "26",
        },
        {
          name: "consumption",
          label: "Mức tiêu hao xe (lít/100km hoặc kWh/100km)",
          defaultValue: "2.2",
        },
        {
          name: "fuelPrice",
          label: "Giá 1 lít xăng hoặc 1 kWh sạc thực tế (đ)",
          defaultValue: "21500",
        },
      ],
      calculate(v) {
        const totalKm = Math.max(0, v.dailyKm) * Math.max(0, v.days);
        const totalFuel = (totalKm / 100) * Math.max(0, v.consumption);
        const monthlyCost = totalFuel * Math.max(0, v.fuelPrice);
        const costPerKm = totalKm > 0 ? monthlyCost / totalKm : 0;
        const warn = totalKm >= 800 || monthlyCost >= 1000000;

        const advice = warn
          ? [
              `Bạn đang di chuyển ${iUser.formatNumber(totalKm)} km/tháng (tương đương gần 25–35 giờ trên đường). Nếu đang ở trọ, việc chuyển về gần chỗ làm/trường học hơn có thể bù lại chi phí thuê phòng nhờ tiết kiệm tiền xăng và thời gian.`,
              "Kiểm tra áp suất lốp 2 tuần/lần (lốp non hơi làm tốn thêm 8–10% xăng) và vệ sinh lọc gió, kim phun định kỳ.",
            ]
          : [
              `Chi phí nhiên liệu chỉ ở mức ${iUser.formatVND(costPerKm)}/km, khá gọn nhẹ so với ngân sách tháng.`,
              "Nên cộng thêm khoảng 150.000–250.000 đ/tháng vào ngân sách đi lại để dự phòng tiền thay nhớt, gửi xe và bảo dưỡng định kỳ.",
            ];

        return {
          mainLabel: "Chi phí nhiên liệu di chuyển mỗi tháng",
          mainValue: iUser.formatVND(monthlyCost),
          breakdown: [
            {
              label: "Tổng quãng đường tháng",
              value: `${iUser.formatNumber(totalKm)} km`,
            },
            {
              label: "Lượng xăng / điện tiêu thụ",
              value: `${iUser.formatNumber(totalFuel, 1)} đơn vị`,
            },
            {
              label: "Chi phí cho mỗi 1 km",
              value: iUser.formatVND(costPerKm),
            },
          ],
          note: "Chưa bao gồm chi phí thay nhớt, gửi xe, rửa xe và bảo dưỡng định kỳ.",
          warn,
          advice,
        };
      },
      understand: [
        "Giúp bạn đánh giá chính xác chi phí đi lại khi cân nhắc chuyển trọ gần chỗ làm/trường học hoặc đổi phương tiện.",
      ],
      source: "Công thức định mức tiêu hao nhiên liệu trên 100 km",
      checkedDate: "11/12/2026",
    },

    "chia-tien-chung": {
      id: "chia-tien-chung",
      title: "Chia tiền chung trong nhóm",
      shortDesc:
        "Nhập số tiền từng người đã chi để tính tự động ai cần chuyển cho ai bao nhiêu.",
      rowsConfig: {
        addLabel: "Thêm thành viên",
        columns: [
          { key: "name", placeholder: "Tên thành viên", numeric: false },
          { key: "paid", placeholder: "Số tiền đã chi (đ)", numeric: true },
        ],
        defaultRows: [
          { name: "Minh", paid: "600000" },
          { name: "Lan", paid: "150000" },
          { name: "Hùng", paid: "0" },
        ],
      },
      calculate(v) {
        const members = (v.rows || []).map((r, idx) => ({
          name: r.name || `Người ${idx + 1}`,
          paid: Math.max(0, r.paid || 0),
        }));

        const count = members.length;
        const total = members.reduce((sum, m) => sum + m.paid, 0);
        const avg = count > 0 ? total / count : 0;

        const debtors = [];
        const creditors = [];
        members.forEach((m) => {
          const diff = m.paid - avg;
          if (diff < -1) debtors.push({ name: m.name, amount: -diff });
          else if (diff > 1) creditors.push({ name: m.name, amount: diff });
        });

        const transfers = [];
        let i = 0;
        let j = 0;
        while (i < debtors.length && j < creditors.length) {
          const pay = Math.min(debtors[i].amount, creditors[j].amount);
          transfers.push(
            `${debtors[i].name} → ${creditors[j].name}: ${iUser.formatVND(pay)}`,
          );
          debtors[i].amount -= pay;
          creditors[j].amount -= pay;
          if (debtors[i].amount < 1) i++;
          if (creditors[j].amount < 1) j++;
        }

        const advice =
          transfers.length > 0
            ? [
                `Chỉ cần thực hiện đúng ${transfers.length} lệnh chuyển khoản bên trên là cân bằng toàn bộ công nợ nhóm mà không cần chuyển lòng vòng.`,
                "Người nhận tiền nên gửi kèm mã QR ngân hàng vào nhóm chat để mọi người tất toán ngay trong ngày.",
              ]
            : [
                "Các thành viên đã chi số tiền bằng nhau nên không cần chuyển khoản thêm.",
                "Nếu nhóm có người không tham gia một khoản riêng (như đồ uống có cồn), hãy tách khoản đó ra tính riêng trước khi chia đều.",
              ];

        return {
          mainLabel: `Mức chi bình quân mỗi người (${count} người)`,
          mainValue: iUser.formatVND(avg),
          breakdown: [
            { label: "Tổng chi phí cả nhóm", value: iUser.formatVND(total) },
            {
              label: "Số giao dịch cần chuyển",
              value: `${transfers.length} lượt`,
            },
          ],
          note:
            transfers.length > 0
              ? `Cách chuyển gọn nhất: ${transfers.join(" | ")}`
              : "Mọi người đã chi bằng nhau, không cần chuyển thêm.",
          warn: false,
          advice,
        };
      },
      understand: [
        "Phép tính chia đều tổng chi phí cho tất cả thành viên có tên trong danh sách.",
      ],
      source:
        "Thuật toán cân bằng công nợ tối thiểu giao dịch (Debt Simplification)",
      checkedDate: "11/12/2026",
    },

    "suc-mua-lam-phat": {
      id: "suc-mua-lam-phat",
      title: "Tính sức mua tiền tệ theo lạm phát",
      shortDesc:
        "Xem một khoản tiền hiện nay sẽ còn sức mua tương đương bao nhiêu sau nhiều năm.",
      fields: [
        {
          name: "amount",
          label: "Số tiền hiện tại (đ)",
          defaultValue: "100000000",
        },
        {
          name: "inflation",
          label: "Mức trượt giá / lạm phát ước tính (%/năm)",
          defaultValue: "4",
        },
        { name: "years", label: "Số năm sau", defaultValue: "10" },
      ],
      calculate(v) {
        const amt = Math.max(0, v.amount);
        const inf = Math.max(0, v.inflation) / 100;
        const yrs = Math.max(0, v.years);

        const realValue = amt / Math.pow(1 + inf, yrs);
        const equivalentFuture = amt * Math.pow(1 + inf, yrs);
        const lost = amt - realValue;

        const advice = [
          `Nếu giữ ${iUser.formatVND(amt)} dưới dạng tiền mặt không sinh lời trong ${yrs} năm, sức mua sẽ bị bào mòn mất ${iUser.formatVND(lost)}.`,
          `Để bảo toàn được giá trị thực, khoản tiền nhàn rỗi này cần được phân bổ vào kênh có tỷ suất sinh lời ròng cao hơn mức lạm phát ${v.inflation}%/năm.`,
          "Riêng các mục tiêu dài hạn như học phí đại học hoặc chi phí y tế thường tăng nhanh hơn CPI chung (khoảng 6–8%/năm), nên dự phòng dư thêm 15–20%.",
        ];

        return {
          mainLabel: `Sức mua thực tế sau ${yrs} năm (quy về giá hôm nay)`,
          mainValue: iUser.formatVND(realValue),
          breakdown: [
            { label: "Phần sức mua bị bào mòn", value: iUser.formatVND(lost) },
            {
              label: `Để mua được giỏ hàng ${iUser.formatVND(amt)} sau ${yrs} năm cần`,
              value: iUser.formatVND(equivalentFuture),
            },
          ],
          note: "Nếu cất tiền mặt không sinh lời, sức mua giảm dần theo tốc độ tăng giá tiêu dùng.",
          warn: yrs >= 5 && lost > amt * 0.25,
          advice,
        };
      },
      understand: [
        "Con số cho thấy tại sao tiền để nhàn rỗi lâu năm cần có kênh sinh lời tối thiểu bằng mức lạm phát.",
      ],
      source:
        "Công thức chiết khấu giá trị thực theo lạm phát PV = FV / (1 + i)^n",
      checkedDate: "11/12/2026",
    },

    "diem-hoa-von": {
      id: "diem-hoa-von",
      title: "Tính điểm hòa vốn bán hàng nhỏ",
      shortDesc:
        "Tính số lượng sản phẩm tối thiểu phải bán mỗi tháng để bù đủ chi phí cố định.",
      fields: [
        {
          name: "fixedCost",
          label: "Tổng chi phí cố định mỗi tháng (đ)",
          defaultValue: "10000000",
        },
        {
          name: "sellPrice",
          label: "Giá bán 1 sản phẩm / đơn hàng (đ)",
          defaultValue: "80000",
        },
        {
          name: "varCost",
          label: "Giá vốn + bao bì + phí sàn 1 sản phẩm (đ)",
          defaultValue: "45000",
        },
      ],
      calculate(v) {
        const margin = v.sellPrice - v.varCost;
        if (margin <= 0) {
          return {
            mainLabel: "Cảnh báo: Chưa có lãi gộp trên mỗi đơn",
            mainValue: "Không thể hòa vốn",
            breakdown: [
              { label: "Lãi gộp mỗi sản phẩm", value: iUser.formatVND(margin) },
            ],
            note: "Giá bán đang thấp hơn hoặc bằng chi phí biến đổi của chính sản phẩm đó.",
            warn: true,
            advice: [
              `Giá bán hiện tại thấp hơn chi phí biến đổi ${iUser.formatVND(Math.abs(margin))}/sản phẩm — càng bán nhiều càng lỗ.`,
              `Cần điều chỉnh giá bán lên tối thiểu trên ${iUser.formatVND(v.varCost * 1.3)} hoặc thương lượng giảm giá nhập trước khi chạy quảng cáo.`,
            ],
          };
        }

        const units = Math.ceil(Math.max(0, v.fixedCost) / margin);
        const revenue = units * v.sellPrice;
        const grossMarginPct = (margin / v.sellPrice) * 100;
        const warn = grossMarginPct < 30;

        const advice = warn
          ? [
              `Biên lãi gộp hiện chỉ đạt ${iUser.formatNumber(grossMarginPct, 1)}% — khá mỏng, rất dễ âm vốn nếu phát sinh đơn hoàn hàng, hư hỏng hoặc tăng phí sàn.`,
              "Hãy thử bán theo combo 2–3 sản phẩm để tăng giá trị trung bình mỗi đơn mà không tốn thêm phí đóng gói và phí sàn cố định.",
              "Đảm bảo trong chi phí cố định đã tính cả tiền công đứng bán của chính bạn.",
            ]
          : [
              `Biên lãi gộp đạt ${iUser.formatNumber(grossMarginPct, 1)}% là mức khỏe để vận hành mô hình nhỏ; mục tiêu tối thiểu là bán được ${iUser.formatNumber(units / 30, 1)} đơn/ngày.`,
              "Nên chừa sẵn 5–10% doanh thu dự phòng cho tỷ lệ hoàn hàng hoặc khuyến mãi theo mùa.",
            ];

        return {
          mainLabel: "Số lượng tối thiểu cần bán để hòa vốn",
          mainValue: `${iUser.formatNumber(units)} sản phẩm / tháng`,
          breakdown: [
            {
              label: "Doanh thu hòa vốn tương ứng",
              value: iUser.formatVND(revenue),
            },
            {
              label: "Lãi gộp mỗi sản phẩm",
              value: `${iUser.formatVND(margin)} (${iUser.formatNumber(grossMarginPct, 1)}%)`,
            },
            {
              label: "Trung bình mỗi ngày (30 ngày)",
              value: `${iUser.formatNumber(units / 30, 1)} đơn/ngày`,
            },
          ],
          note:
            "Từ sản phẩm thứ " +
            iUser.formatNumber(units + 1) +
            " trở đi mới bắt đầu tạo ra lợi nhuận ròng.",
          warn,
          advice,
        };
      },
      understand: [
        "Giúp người mở quán nhỏ hoặc bán hàng online kiểm tra tính khả thi trước khi thuê mặt bằng hoặc nhập hàng lớn.",
      ],
      source: "Phân tích điểm hòa vốn kế toán quản trị (Break-Even Point)",
      checkedDate: "11/12/2026",
    },

    "gia-mon-do-gio-lao-dong": {
      id: "gia-mon-do-gio-lao-dong",
      title: "Quy đổi giá món đồ ra giờ lao động",
      shortDesc:
        "Xem bạn phải làm việc bao nhiêu giờ thực tế để mua món đồ đang định chi tiền.",
      fields: [
        {
          name: "itemPrice",
          label: "Giá món đồ định mua (đ)",
          defaultValue: "4500000",
        },
        {
          name: "netIncome",
          label: "Thu nhập thực nhận mỗi tháng của bạn (đ)",
          defaultValue: "12000000",
        },
        {
          name: "workHours",
          label: "Tổng số giờ làm việc trong tháng (giờ)",
          defaultValue: "176",
        },
      ],
      calculate(v) {
        const hours = Math.max(1, v.workHours);
        const hourly = Math.max(0, v.netIncome) / hours;
        const neededHours = hourly > 0 ? Math.max(0, v.itemPrice) / hourly : 0;
        const neededDays = neededHours / 8;
        const warn = neededHours >= 30;

        const advice = warn
          ? [
              `Món đồ này tương đương ${iUser.formatNumber(neededDays, 1)} ngày công làm việc trọn vẹn của bạn. Hãy áp dụng quy tắc chờ 72 giờ trước khi thanh toán để tránh mua theo cảm xúc.`,
              "Nếu thực sự cần thiết, hãy trích riêng mỗi tuần một khoản cố định để mua bằng tiền mặt thay vì dùng thẻ tín dụng trả chậm.",
            ]
          : [
              `Món đồ tốn khoảng ${iUser.formatNumber(neededHours, 1)} giờ lao động; hãy chờ thêm 24 giờ và tự hỏi món đồ này có được dùng thường xuyên trong 6 tháng tới không.`,
              "Ưu tiên thanh toán từ quỹ 'chi tiêu cá nhân' trong tháng để không lấn sang tiền tiết kiệm.",
            ];

        return {
          mainLabel: "Thời gian lao động tương đương để mua",
          mainValue: `${iUser.formatNumber(neededHours, 1)} giờ làm việc`,
          breakdown: [
            {
              label: "Tương đương số ngày công (8h/ngày)",
              value: `${iUser.formatNumber(neededDays, 1)} ngày`,
            },
            {
              label: "Thu nhập mỗi giờ của bạn",
              value: `${iUser.formatVND(hourly)} / giờ`,
            },
          ],
          note: "Nếu tính trên phần thu nhập dư sau khi trừ tiền ăn ở bắt buộc, thời gian tích lũy sẽ dài hơn.",
          warn,
          advice,
        };
      },
      understand: [
        "Chuyển giá tiền sang thời gian sống giúp giảm mua sắm bốc đồng hiệu quả hơn việc chỉ nhìn con số giảm giá.",
      ],
      source:
        "Phương pháp đo lường chi phí thời gian sống (Your Money or Your Life)",
      checkedDate: "11/12/2026",
    },

    "dem-ngay-lam-viec": {
      id: "dem-ngay-lam-viec",
      title: "Đếm số ngày & ngày làm việc thực tế",
      shortDesc:
        "Tính tổng số ngày lịch và số ngày công thực tế giữa hai mốc thời gian.",
      fields: [
        {
          name: "startDate",
          label: "Ngày bắt đầu",
          type: "date",
          defaultValue: "2026-12-01",
        },
        {
          name: "endDate",
          label: "Ngày kết thúc",
          type: "date",
          defaultValue: "2026-12-31",
        },
        {
          name: "satMode",
          label: "Chế độ làm việc thứ Bảy",
          type: "select",
          defaultValue: "no",
          options: [
            { value: "no", label: "Nghỉ thứ Bảy & Chủ nhật" },
            { value: "half", label: "Làm nửa ngày thứ Bảy (0,5 công)" },
            { value: "yes", label: "Làm cả ngày thứ Bảy (1 công)" },
          ],
        },
      ],
      calculate(v) {
        if (!v.startDate || !v.endDate) {
          return {
            mainLabel: "Ngày làm việc",
            mainValue: "Chọn đủ 2 ngày",
            breakdown: [],
            advice: ["Chọn đủ ngày bắt đầu và ngày kết thúc để tính."],
          };
        }
        const start = new Date(`${v.startDate}T00:00:00`);
        const end = new Date(`${v.endDate}T00:00:00`);
        if (end < start) {
          return {
            mainLabel: "Lỗi khoảng thời gian",
            mainValue: "Ngày kết thúc < Ngày bắt đầu",
            breakdown: [],
            warn: true,
            advice: [
              "Ngày kết thúc đang nằm trước ngày bắt đầu; hãy chọn lại mốc thời gian hợp lệ.",
            ],
          };
        }

        let totalDays = 0;
        let workDays = 0;
        let sundays = 0;
        let saturdays = 0;

        const cur = new Date(start);
        while (cur <= end) {
          totalDays++;
          const day = cur.getDay();
          if (day === 0) {
            sundays++;
          } else if (day === 6) {
            saturdays++;
            if (v.satMode === "yes") workDays += 1;
            else if (v.satMode === "half") workDays += 0.5;
          } else {
            workDays += 1;
          }
          cur.setDate(cur.getDate() + 1);
        }

        const bufferDays = Math.max(1, Math.round(workDays * 0.15));

        return {
          mainLabel: "Tổng số ngày làm việc thực tế (tính cả 2 đầu mốc)",
          mainValue: `${iUser.formatNumber(workDays, workDays % 1 === 0 ? 0 : 1)} ngày công`,
          breakdown: [
            { label: "Tổng số ngày theo lịch", value: `${totalDays} ngày` },
            { label: "Số ngày Chủ nhật", value: `${sundays} ngày` },
            { label: "Số ngày thứ Bảy", value: `${saturdays} ngày` },
          ],
          note: "Chưa trừ các ngày nghỉ lễ, Tết rơi vào giữa tuần.",
          warn: false,
          advice: [
            `Nếu dùng quỹ ${iUser.formatNumber(workDays, 1)} ngày công này để lập tiến độ công việc, bạn nên chừa sẵn khoảng ${bufferDays} ngày dự phòng cho các việc phát sinh.`,
            "Kiểm tra xem khoảng thời gian này có vắt qua ngày nghỉ lễ quốc gia (Tết Dương lịch, Tết Âm lịch, 30/4, 2/9) để trừ thêm cho khớp thực tế.",
          ],
        };
      },
      understand: [
        "Hữu ích khi tính ngày công thử việc, tiến độ dự án hoặc đếm ngược thời hạn hợp đồng.",
      ],
      source: "Lịch Gregorius chuẩn (ISO 8601)",
      checkedDate: "11/12/2026",
    },
  },
};

document.addEventListener("DOMContentLoaded", () => {
  iUser.initTopicPage(DOISONG_CONFIG);
});
