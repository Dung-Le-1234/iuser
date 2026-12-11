/**
 * iUser - Toàn bộ công thức chủ đề Tài Chính (9 công cụ)
 */

const TAICHINH_CONFIG = {
  title: "Tài Chính",
  subtitle:
    "Tự kiểm tra lãi kép, lãi thực trả góp, lịch trả nợ, lương Net và dòng tiền cá nhân.",
  disclaimer:
    "Lưu ý: Mọi phép tính tài chính trên iUser phản ánh toán học dựa trên số liệu bạn nhập, không thay thế tư vấn đầu tư hay pháp lý.",
  tools: {
    "lai-kep": {
      id: "lai-kep",
      title: "Tính lãi kép tích lũy",
      shortDesc:
        "Xem tổng tài sản và tiền lãi sinh ra khi gửi gốc ban đầu kèm góp đều hằng tháng.",
      fields: [
        {
          name: "principal",
          label: "Số tiền gốc ban đầu (đ)",
          defaultValue: "10000000",
        },
        {
          name: "monthlyAdd",
          label: "Góp thêm mỗi tháng (đ)",
          defaultValue: "2000000",
        },
        {
          name: "annualRate",
          label: "Lãi suất kỳ vọng (%/năm)",
          defaultValue: "7",
        },
        {
          name: "years",
          label: "Thời gian tích lũy (năm)",
          defaultValue: "10",
        },
      ],
      calculate(v) {
        const P = Math.max(0, v.principal);
        const PMT = Math.max(0, v.monthlyAdd);
        const r = Math.max(0, v.annualRate) / 100 / 12;
        const n = Math.max(0, Math.round(v.years * 12));

        const fvPrincipal = P * Math.pow(1 + r, n);
        const fvMonthly =
          r > 0 ? PMT * ((Math.pow(1 + r, n) - 1) / r) : PMT * n;
        const total = fvPrincipal + fvMonthly;
        const totalPrincipal = P + PMT * n;
        const totalInterest = total - totalPrincipal;
        const interestShare = total > 0 ? (totalInterest / total) * 100 : 0;

        const advice = [];
        if (v.years < 5) {
          advice.push(
            "Trong 3–5 năm đầu, tốc độ tăng trưởng chủ yếu đến từ tiền bạn tự góp thêm; kỷ luật trích tiền đều hằng tháng quan trọng hơn việc tìm lãi suất cao.",
          );
        } else {
          advice.push(
            `Sau ${v.years} năm, tiền lãi chiếm tới ${iUser.formatNumber(interestShare, 1)}% tổng tài sản nhờ hiệu ứng lãi mẹ đẻ lãi con.`,
          );
        }

        if (v.annualRate > 12) {
          advice.push(
            `Mức sinh lời kỳ vọng ${v.annualRate}%/năm thuộc nhóm rủi ro cao; bạn nên thử giảm lãi suất xuống 7–8% để xem kịch bản an toàn.`,
          );
        } else {
          advice.push(
            "Cài đặt chuyển khoản tự động ngay ngày nhận lương để tránh ngắt quãng chuỗi tích lũy.",
          );
        }

        return {
          mainLabel: `Tổng số tiền sau ${v.years} năm`,
          mainValue: iUser.formatVND(total),
          breakdown: [
            {
              label: "Tổng vốn bạn tự bỏ ra",
              value: iUser.formatVND(totalPrincipal),
            },
            {
              label: "Tổng tiền lãi sinh thêm",
              value: iUser.formatVND(totalInterest),
            },
            {
              label: "Tỷ trọng tiền lãi / tổng nhận",
              value: `${iUser.formatNumber(interestShare, 1)}%`,
            },
          ],
          note: "Lãi được ghép theo chu kỳ hằng tháng vào cuối mỗi kỳ.",
          warn: v.annualRate > 15,
          advice,
        };
      },
      understand: [
        "Con số này cho biết tổng giá trị danh nghĩa nếu lãi suất duy trì ổn định và toàn bộ tiền lãi được tái đầu tư.",
        "Con số này CHƯA trừ lạm phát và thuế thu nhập (nếu đầu tư chứng chỉ quỹ/cổ phiếu).",
      ],
      source:
        "Công thức giá trị tương lai chuỗi tiền tệ đều (Future Value of Annuity) – Toán tài chính cơ bản",
      checkedDate: "11/12/2026",
    },

    "lai-that-tra-gop": {
      id: "lai-that-tra-gop",
      title: "Tính lãi thật khi mua trả góp",
      shortDesc:
        "Quy đổi phí hồ sơ, bảo hiểm khoản vay và tiền góp mỗi tháng ra lãi suất thực tế (APR).",
      fields: [
        {
          name: "itemPrice",
          label: "Giá niêm yết món hàng (đ)",
          defaultValue: "20000000",
        },
        {
          name: "downPayment",
          label: "Số tiền trả trước (đ)",
          defaultValue: "4000000",
        },
        { name: "months", label: "Số tháng trả góp", defaultValue: "12" },
        {
          name: "monthlyPay",
          label: "Tiền phải đóng mỗi tháng (đ)",
          defaultValue: "1550000",
        },
        {
          name: "upfrontFee",
          label: "Phí hồ sơ / bảo hiểm / chuyển đổi (đ)",
          defaultValue: "500000",
        },
      ],
      calculate(v) {
        const financed = Math.max(
          0,
          v.itemPrice - v.downPayment - v.upfrontFee,
        );
        const n = Math.max(1, Math.round(v.months));
        const pmt = Math.max(0, v.monthlyPay);
        const totalPaid = pmt * n;
        const totalCost = totalPaid - (v.itemPrice - v.downPayment);

        let apr = 0;
        if (financed > 0 && totalPaid > financed) {
          let low = 0;
          let high = 1;
          for (let i = 0; i < 80; i++) {
            const mid = (low + high) / 2;
            const pv = pmt * ((1 - Math.pow(1 + mid, -n)) / mid);
            if (pv > financed) low = mid;
            else high = mid;
          }
          apr = ((low + high) / 2) * 12 * 100;
        }

        const warn = apr > 15;
        let advice = [
          "Mức chi phí trả góp rất thấp (tương đương 0% thực tế); bạn có thể tận dụng để giữ tiền mặt trong quỹ dự phòng.",
          "Đặt lịch nhắc thanh toán trước hạn 3 ngày để tránh phí phạt trả chậm rất cao của thẻ/công ty tài chính.",
        ];

        if (apr > 15) {
          advice = [
            `Dù gói vay có thể quảng cáo lãi suất thấp, khi cộng đủ phí hồ sơ và tiền góp hằng tháng thì lãi suất thực lên tới ${iUser.formatNumber(apr, 1)}%/năm (tốn thêm ${iUser.formatVND(totalCost)}).`,
            `Nếu món đồ chưa thực sự cấp bách, việc tự tiết kiệm ${iUser.formatVND(pmt)}/tháng trong ${Math.max(1, Math.ceil((v.itemPrice - v.downPayment) / Math.max(1, pmt)))} tháng sẽ giúp bạn mua đứt mà không mất thêm chi phí vay.`,
          ];
        } else if (apr > 3) {
          advice = [
            `Lãi suất thực tế ${iUser.formatNumber(apr, 1)}%/năm ngang với vay tiêu dùng ngân hàng; hãy thử tăng số tiền trả trước lên 40–50% để giảm tổng phí phải chịu.`,
            "Kiểm tra kỹ xem hợp đồng có tự động đính kèm bảo hiểm khoản vay không bắt buộc hay không.",
          ];
        }

        return {
          mainLabel: "Lãi suất thực tế quy đổi theo năm (APR)",
          mainValue: `${iUser.formatNumber(apr, 2)}% / năm`,
          breakdown: [
            {
              label: "Số tiền thực vay sau trừ phí",
              value: iUser.formatVND(financed),
            },
            {
              label: "Tổng tiền trả góp các kỳ",
              value: iUser.formatVND(totalPaid),
            },
            {
              label: "Tổng chi phí đội thêm",
              value: iUser.formatVND(totalCost),
            },
          ],
          note: "Mức lãi suất thực tế đã quy đổi toàn bộ phí chuyển đổi và bảo hiểm ban đầu.",
          warn,
          advice,
        };
      },
      understand: [
        "Nhiều gói quảng cáo 'trả góp 0%' nhưng thu phí chuyển đổi 3–8% hoặc phí quản lý hằng tháng; APR gộp toàn bộ chi phí này.",
      ],
      source:
        "Phương pháp tỷ suất hoàn vốn nội bộ IRR / Annual Percentage Rate (APR)",
      checkedDate: "11/12/2026",
    },

    "khoan-vay": {
      id: "khoan-vay",
      title: "Tính lịch trả nợ khoản vay",
      shortDesc:
        "So sánh tiền trả hằng tháng và tổng lãi theo dư nợ giảm dần hoặc lãi phẳng.",
      fields: [
        {
          name: "loanAmount",
          label: "Số tiền vay (đ)",
          defaultValue: "200000000",
        },
        { name: "months", label: "Thời hạn vay (tháng)", defaultValue: "36" },
        {
          name: "annualRate",
          label: "Lãi suất công bố (%/năm)",
          defaultValue: "10",
        },
        {
          name: "method",
          label: "Cách tính lãi",
          type: "select",
          defaultValue: "reducing",
          options: [
            { value: "reducing", label: "Dư nợ giảm dần (gốc chia đều)" },
            { value: "annuity", label: "Dư nợ giảm dần (trả đều mỗi tháng)" },
            { value: "flat", label: "Lãi phẳng trên dư nợ ban đầu" },
          ],
        },
      ],
      calculate(v) {
        const P = Math.max(0, v.loanAmount);
        const n = Math.max(1, Math.round(v.months));
        const rm = Math.max(0, v.annualRate) / 100 / 12;

        if (v.method === "flat") {
          const monthlyPrincipal = P / n;
          const monthlyInterest = P * rm;
          const monthlyTotal = monthlyPrincipal + monthlyInterest;
          const totalInterest = monthlyInterest * n;
          return {
            mainLabel: "Số tiền phải trả cố định mỗi tháng",
            mainValue: iUser.formatVND(monthlyTotal),
            breakdown: [
              {
                label: "Tổng tiền lãi phải trả",
                value: iUser.formatVND(totalInterest),
              },
              {
                label: "Tổng gốc + lãi",
                value: iUser.formatVND(P + totalInterest),
              },
              {
                label: "Gốc trả mỗi tháng",
                value: iUser.formatVND(monthlyPrincipal),
              },
            ],
            note: "Lãi phẳng tính trên toàn bộ nợ gốc ban đầu nên tổng lãi cao gần gấp đôi dư nợ giảm dần.",
            warn: true,
            advice: [
              "Bạn đang chọn cách tính lãi phẳng: lãi suất thực tế bạn phải gánh gần gấp đôi con số công bố vì tiền lãi vẫn tính trên phần gốc đã trả.",
              "Nên ưu tiên hỏi ngân hàng gói vay tính theo dư nợ giảm dần và giữ tổng tiền trả nợ dưới 35–40% thu nhập thực nhận hằng tháng.",
            ],
          };
        }

        if (v.method === "annuity") {
          const emi =
            rm > 0
              ? (P * rm * Math.pow(1 + rm, n)) / (Math.pow(1 + rm, n) - 1)
              : P / n;
          const totalPaid = emi * n;
          const totalInterest = totalPaid - P;
          return {
            mainLabel: "Số tiền trả đều mỗi tháng (EMI)",
            mainValue: iUser.formatVND(emi),
            breakdown: [
              {
                label: "Tổng tiền lãi phải trả",
                value: iUser.formatVND(totalInterest),
              },
              { label: "Tổng gốc + lãi", value: iUser.formatVND(totalPaid) },
              { label: "Lãi tháng đầu tiên", value: iUser.formatVND(P * rm) },
            ],
            note: "Những tháng đầu phần lớn tiền đóng dùng để trả lãi, tiền gốc giảm chậm hơn.",
            warn: false,
            advice: [
              `Để đảm bảo an toàn tài chính, thu nhập ròng hằng tháng của bạn nên đạt tối thiểu ${iUser.formatVND(emi / 0.4)} (để tiền trả nợ không vượt quá 40% thu nhập).`,
              "Kiểm tra rõ biên độ lãi suất thả nổi sau thời gian ưu đãi (thường từ tháng thứ 7 hoặc 13) và mức phí phạt trả nợ trước hạn.",
            ],
          };
        }

        const monthlyPrincipal = P / n;
        const firstMonth = monthlyPrincipal + P * rm;
        const lastMonth = monthlyPrincipal + monthlyPrincipal * rm;
        const totalInterest = P * rm * ((n + 1) / 2);

        return {
          mainLabel: "Tiền trả tháng đầu tiên (cao nhất)",
          mainValue: iUser.formatVND(firstMonth),
          breakdown: [
            {
              label: "Tiền trả tháng cuối cùng",
              value: iUser.formatVND(lastMonth),
            },
            {
              label: "Tổng tiền lãi phải trả",
              value: iUser.formatVND(totalInterest),
            },
            {
              label: "Tổng gốc + lãi",
              value: iUser.formatVND(P + totalInterest),
            },
          ],
          note: "Tiền trả hằng tháng giảm dần đều theo số dư nợ gốc còn lại.",
          warn: false,
          advice: [
            `Áp lực trả nợ lớn nhất rơi vào năm đầu tiên (${iUser.formatVND(firstMonth)}/tháng); hãy chắc chắn khoản này dưới 35–40% thu nhập thực nhận.`,
            "Nếu có khoản thưởng cuối năm, việc trả bớt gốc trong nửa đầu kỳ hạn vay sẽ giúp tiết kiệm được phần lớn tiền lãi.",
          ],
        };
      },
      understand: [
        "Giúp bạn biết chính xác áp lực dòng tiền tháng cao nhất để tránh mất khả năng thanh toán.",
      ],
      source:
        "Công thức khấu hao khoản vay (Loan Amortization) – Ngân hàng & Tài chính tiêu dùng",
      checkedDate: "11/12/2026",
    },

    "muc-tieu-tiet-kiem": {
      id: "muc-tieu-tiet-kiem",
      title: "Tính tiền cần để dành theo mục tiêu",
      shortDesc:
        "Tính số tiền cần trích ra mỗi tháng để đạt được khoản quỹ mong muốn đúng hạn.",
      fields: [
        {
          name: "target",
          label: "Số tiền mục tiêu muốn đạt (đ)",
          defaultValue: "100000000",
        },
        {
          name: "current",
          label: "Số tiền đã có sẵn (đ)",
          defaultValue: "15000000",
        },
        {
          name: "months",
          label: "Thời gian dự kiến (tháng)",
          defaultValue: "24",
        },
        {
          name: "annualRate",
          label: "Lãi suất tiết kiệm dự kiến (%/năm)",
          defaultValue: "5",
        },
      ],
      calculate(v) {
        const target = Math.max(0, v.target);
        const current = Math.max(0, v.current);
        const n = Math.max(1, Math.round(v.months));
        const rm = Math.max(0, v.annualRate) / 100 / 12;

        const fvCurrent = current * Math.pow(1 + rm, n);
        const gap = Math.max(0, target - fvCurrent);
        const monthlyNeed =
          rm > 0 ? (gap * rm) / (Math.pow(1 + rm, n) - 1) : gap / n;

        const advice =
          gap === 0
            ? [
                "Khoản tiền hiện có cộng với lãi suất kỳ vọng đã đủ đạt mục tiêu mà không cần góp thêm.",
                "Giữ khoản tiền này ở kênh kỳ hạn tương ứng với thời điểm cần dùng để tránh rủi ro rút trước hạn.",
              ]
            : [
                `Thiết lập lệnh chuyển khoản tự động ${iUser.formatVND(monthlyNeed)} ngay ngày nhận lương sang một tài khoản riêng ('trả cho mình trước').`,
                `Nếu mức trích ${iUser.formatVND(monthlyNeed)}/tháng vượt quá 25% thu nhập hiện tại, hãy kéo dài thời hạn thêm 6–12 tháng để kế hoạch bền vững hơn.`,
              ];

        return {
          mainLabel: "Số tiền cần tiết kiệm mỗi tháng",
          mainValue: iUser.formatVND(monthlyNeed),
          breakdown: [
            {
              label: "Vốn có sẵn tăng thành",
              value: iUser.formatVND(fvCurrent),
            },
            {
              label: "Phần còn phải tích lũy thêm",
              value: iUser.formatVND(gap),
            },
            {
              label: "Tương đương mỗi ngày",
              value: iUser.formatVND(monthlyNeed / 30),
            },
          ],
          note: "Nên trích ngay khoản này vào ngày nhận lương.",
          warn: false,
          advice,
        };
      },
      understand: [
        "Con số cho biết định mức tiết kiệm hằng tháng cần thiết nếu lãi suất không đổi.",
      ],
      source: "Công thức khoản thanh toán định kỳ PMT – Toán tài chính",
      checkedDate: "11/12/2026",
    },

    "quy-du-phong": {
      id: "quy-du-phong",
      title: "Tính quỹ dự phòng khẩn cấp",
      shortDesc:
        "Xác định số tiền tối thiểu cần có để trang trải sinh hoạt khi mất thu nhập tạm thời.",
      fields: [
        {
          name: "essentialCost",
          label: "Chi phí thiết yếu thực tế mỗi tháng (đ)",
          defaultValue: "8500000",
        },
        {
          name: "targetMonths",
          label: "Số tháng muốn dự phòng",
          defaultValue: "6",
        },
        {
          name: "currentFund",
          label: "Số tiền dự phòng hiện có (đ)",
          defaultValue: "20000000",
        },
        {
          name: "monthlySave",
          label: "Khả năng để dành mỗi tháng (đ)",
          defaultValue: "3000000",
        },
      ],
      calculate(v) {
        const cost = Math.max(0, v.essentialCost);
        const months = Math.max(1, v.targetMonths);
        const current = Math.max(0, v.currentFund);
        const save = Math.max(0, v.monthlySave);

        const targetFund = cost * months;
        const missing = Math.max(0, targetFund - current);
        const monthsToDone =
          missing === 0 ? 0 : save > 0 ? Math.ceil(missing / save) : Infinity;
        const coveredMonths = cost > 0 ? current / cost : 0;
        const warn = coveredMonths < 3;

        const advice =
          missing === 0
            ? [
                `Bạn đã hoàn thành quỹ dự phòng ${months} tháng; toàn bộ khoản tích lũy dư mỗi tháng từ nay có thể chuyển sang các kênh đầu tư dài hạn.`,
                "Giữ quỹ dự phòng ở tài khoản tách biệt hoặc gửi tiết kiệm kỳ hạn 1 tháng để rút được ngay khi phát sinh việc khẩn cấp.",
              ]
            : [
                `Ưu tiên lấp đầy mốc tối thiểu 3 tháng chi phí thiết yếu (${iUser.formatVND(cost * 3)}) trước khi bỏ tiền vào các kênh đầu tư biến động mạnh.`,
                "Chỉ dùng quỹ này cho tình huống bất khả kháng (mất việc, ốm đau, sửa chữa cấp bách), không dùng cho mua sắm hay du lịch.",
              ];

        return {
          mainLabel: `Mức quỹ dự phòng mục tiêu (${months} tháng)`,
          mainValue: iUser.formatVND(targetFund),
          breakdown: [
            { label: "Số tiền còn thiếu", value: iUser.formatVND(missing) },
            {
              label: "Thời gian hoàn thành dự kiến",
              value:
                missing === 0
                  ? "Đã đạt đủ"
                  : isFinite(monthsToDone)
                    ? `${monthsToDone} tháng`
                    : "Chưa có khoản trích",
            },
            {
              label: "Số tháng trụ được hiện tại",
              value: `${iUser.formatNumber(coveredMonths, 1)} tháng`,
            },
          ],
          note: "Chỉ tính chi phí bắt buộc (tiền nhà, ăn uống cơ bản, điện nước, thuốc men).",
          warn,
          advice,
        };
      },
      understand: [
        "Quỹ dự phòng là lớp đệm thanh khoản giúp bạn không phải vay nóng hoặc bán lỗ tài sản khi gặp biến cố.",
      ],
      source: "Nguyên tắc lập kế hoạch tài chính cá nhân – CFP Board",
      checkedDate: "11/12/2026",
    },

    "phan-bo-thu-nhap": {
      id: "phan-bo-thu-nhap",
      title: "Phân bổ thu nhập thực nhận hằng tháng",
      shortDesc:
        "Chia ngân sách theo tỷ lệ thực tế của bạn cho thiết yếu, cá nhân và tích lũy.",
      fields: [
        {
          name: "netIncome",
          label: "Thu nhập thực nhận hằng tháng (đ)",
          defaultValue: "15000000",
        },
      ],
      customFields: [
        {
          name: "needsPct",
          label: "Nhu cầu thiết yếu (%)",
          defaultValue: "50",
        },
        {
          name: "wantsPct",
          label: "Chi tiêu cá nhân / linh hoạt (%)",
          defaultValue: "30",
        },
        {
          name: "savePct",
          label: "Tiết kiệm / trả nợ / đầu tư (%)",
          defaultValue: "20",
        },
      ],
      calculate(v) {
        const inc = Math.max(0, v.netIncome);
        const totalPct = v.needsPct + v.wantsPct + v.savePct;
        const needs = (inc * v.needsPct) / 100;
        const wants = (inc * v.wantsPct) / 100;
        const save = (inc * v.savePct) / 100;
        const warn = Math.round(totalPct) !== 100 || v.savePct < 15;

        const advice = [];
        if (Math.round(totalPct) !== 100) {
          advice.push(
            `Tổng 3 tỷ lệ của bạn đang là ${totalPct}%; hãy điều chỉnh lại cho tròn đúng 100% để kiểm soát đủ dòng tiền.`,
          );
        }
        if (v.savePct < 15) {
          advice.push(
            `Tỷ lệ tích lũy ${v.savePct}% đang khá mỏng; hãy thử trích trước tối thiểu 15–20% (${iUser.formatVND(inc * 0.2)}/tháng) ngay khi nhận lương.`,
          );
        } else {
          advice.push(
            `Tách ngay ${iUser.formatVND(save)} sang tài khoản tiết kiệm vào đầu tháng, phần còn lại mới dùng cho chi tiêu.`,
          );
        }
        if (v.needsPct > 65) {
          advice.push(
            "Chi phí thiết yếu vượt 65% thu nhập làm giảm độ linh hoạt tài chính; cần rà soát lại chi phí thuê nhà, đi lại hoặc ăn uống hằng ngày.",
          );
        }

        return {
          mainLabel: `Hạn mức thiết yếu (${v.needsPct}%)`,
          mainValue: iUser.formatVND(needs),
          breakdown: [
            {
              label: `Chi tiêu cá nhân (${v.wantsPct}%)`,
              value: iUser.formatVND(wants),
            },
            {
              label: `Tiết kiệm & đầu tư (${v.savePct}%)`,
              value: iUser.formatVND(save),
            },
            {
              label: "Tổng tỷ lệ đang chia",
              value: `${iUser.formatNumber(totalPct, 0)}%`,
            },
          ],
          note: "Bạn có thể tự sửa 3 tỷ lệ % ở khung tham số bên trên cho khớp chi phí sinh hoạt thực tế.",
          warn,
          advice,
        };
      },
      understand: [
        "Quy tắc 50/30/20 chỉ là khung khởi điểm; bạn có thể điều chỉnh linh hoạt theo mức sống tại nơi ở.",
      ],
      source: "Quy tắc ngân sách 50/30/20 – Elizabeth Warren (All Your Worth)",
      checkedDate: "11/12/2026",
    },

    "thoat-no-the": {
      id: "thoat-no-the",
      title: "Tính thời gian trả hết nợ thẻ tín dụng",
      shortDesc:
        "Xem mất bao nhiêu tháng và tốn bao nhiêu tiền lãi nếu trả một mức cố định mỗi tháng.",
      fields: [
        {
          name: "balance",
          label: "Dư nợ thẻ tín dụng hiện tại (đ)",
          defaultValue: "20000000",
        },
        {
          name: "annualRate",
          label: "Lãi suất thẻ tín dụng (%/năm)",
          defaultValue: "28",
        },
        {
          name: "monthlyPay",
          label: "Số tiền bạn dự định trả mỗi tháng (đ)",
          defaultValue: "2000000",
        },
      ],
      calculate(v) {
        let bal = Math.max(0, v.balance);
        const rm = Math.max(0, v.annualRate) / 100 / 12;
        const pmt = Math.max(0, v.monthlyPay);
        const firstMonthInterest = bal * rm;

        if (bal === 0) {
          return {
            mainLabel: "Thời gian trả hết nợ",
            mainValue: "0 tháng",
            breakdown: [],
            note: "Bạn không có dư nợ.",
            warn: false,
            advice: [
              "Luôn thanh toán đủ 100% dư nợ sao kê trước hạn để tận dụng thời gian miễn lãi 45–55 ngày.",
            ],
          };
        }

        if (pmt <= firstMonthInterest) {
          return {
            mainLabel: "Cảnh báo: Không thể trả hết nợ",
            mainValue: "Tiền trả < Tiền lãi/tháng",
            breakdown: [
              {
                label: "Tiền lãi phát sinh riêng tháng đầu",
                value: iUser.formatVND(firstMonthInterest),
              },
              {
                label: "Mức trả tối thiểu để giảm được gốc",
                value: iUser.formatVND(firstMonthInterest + 100000),
              },
            ],
            note: "Mức đóng hằng tháng thấp hơn tiền lãi phát sinh nên dư nợ sẽ phình to mãi mãi.",
            warn: true,
            advice: [
              "Tạm khóa tính năng thanh toán trên thẻ này để chặn phát sinh thêm dư nợ mới.",
              `Cần nâng mức trả hằng tháng lên tối thiểu trên ${iUser.formatVND(firstMonthInterest + 300000)} để bắt đầu trừ được vào tiền gốc.`,
            ],
          };
        }

        let months = 0;
        let totalInterest = 0;
        while (bal > 0 && months < 600) {
          const interest = bal * rm;
          totalInterest += interest;
          bal = bal + interest - pmt;
          months++;
        }

        const warn = months > 12;
        const advice = warn
          ? [
              `Thời gian trả nợ kéo dài ${months} tháng khiến bạn mất thêm ${iUser.formatVND(totalInterest)} tiền lãi; hãy tạm ngưng quẹt thêm giao dịch mới trên thẻ này.`,
              "Nếu có khoản thưởng hoặc thu nhập phụ, hãy ưu tiên tất toán dứt điểm thẻ tín dụng trước vì lãi suất thẻ (24–36%/năm) cao hơn hầu hết các khoản vay khác.",
            ]
          : [
              `Bạn sẽ tất toán xong dư nợ trong ${months} tháng nếu không quẹt thêm giao dịch mới trên thẻ này.`,
              "Sau khi trả hết nợ, hãy cài trích nợ tự động 100% dư nợ sao kê hằng tháng để không bao giờ bị tính lãi thẻ.",
            ];

        return {
          mainLabel: "Thời gian trả dứt điểm dư nợ",
          mainValue: `${months} tháng`,
          breakdown: [
            {
              label: "Tổng tiền lãi phải chịu",
              value: iUser.formatVND(totalInterest),
            },
            {
              label: "Tổng tiền phải thanh toán",
              value: iUser.formatVND(v.balance + totalInterest),
            },
            {
              label: "Lãi phát sinh tháng đầu",
              value: iUser.formatVND(firstMonthInterest),
            },
          ],
          note: "Giả định bạn ngừng quẹt thêm giao dịch mới trên thẻ này trong suốt thời gian trả nợ.",
          warn,
          advice,
        };
      },
      understand: [
        "Lãi thẻ tín dụng thường dao động 24–36%/năm và tính ngay trên toàn bộ dư nợ nếu không thanh toán đủ 100% sao kê.",
      ],
      source:
        "Công thức khấu hao dư nợ quay vòng (Revolving Credit Amortization)",
      checkedDate: "11/12/2026",
    },

    "luong-net-gross": {
      id: "luong-net-gross",
      title: "Quy đổi lương Gross sang Net thực nhận",
      shortDesc:
        "Tính lương thực nhận sau bảo hiểm và thuế TNCN với mức đóng thực tế của bạn.",
      fields: [
        {
          name: "gross",
          label: "Lương Gross thỏa thuận (đ/tháng)",
          defaultValue: "20000000",
        },
        {
          name: "dependents",
          label: "Số người phụ thuộc đã đăng ký",
          defaultValue: "0",
        },
      ],
      customFields: [
        {
          name: "insBase",
          label: "Mức lương đóng bảo hiểm thực tế (đ)",
          defaultValue: "20000000",
          hint: "Nhập bằng lương Gross hoặc mức lương cơ bản ghi trên hợp đồng đóng BH",
        },
        {
          name: "insPct",
          label: "Tỷ lệ trích BH người lao động (%)",
          defaultValue: "10.5",
        },
        {
          name: "selfDeduct",
          label: "Giảm trừ gia cảnh bản thân (đ)",
          defaultValue: "11000000",
        },
        {
          name: "depDeduct",
          label: "Giảm trừ mỗi người phụ thuộc (đ)",
          defaultValue: "4400000",
        },
      ],
      calculate(v) {
        const gross = Math.max(0, v.gross);
        const insurance =
          Math.max(0, v.insBase) * (Math.max(0, v.insPct) / 100);
        const beforeTax = Math.max(0, gross - insurance);
        const totalDeduct =
          Math.max(0, v.selfDeduct) +
          Math.max(0, v.dependents) * Math.max(0, v.depDeduct);
        const taxable = Math.max(0, beforeTax - totalDeduct);

        const brackets = [
          { limit: 5000000, rate: 0.05 },
          { limit: 10000000, rate: 0.1 },
          { limit: 18000000, rate: 0.15 },
          { limit: 32000000, rate: 0.2 },
          { limit: 52000000, rate: 0.25 },
          { limit: 80000000, rate: 0.3 },
          { limit: Infinity, rate: 0.35 },
        ];

        let tax = 0;
        let prevLimit = 0;
        for (const b of brackets) {
          if (taxable > prevLimit) {
            const chunk = Math.min(taxable, b.limit) - prevLimit;
            tax += chunk * b.rate;
            prevLimit = b.limit;
          } else {
            break;
          }
        }

        const net = gross - insurance - tax;
        const advice = [
          "Khi đàm phán hợp đồng lao động, hãy hỏi rõ công ty đóng bảo hiểm trên 100% lương Gross hay trên mức lương cơ bản để tính đúng lương Net.",
        ];
        if (tax > 0 && v.dependents === 0) {
          advice.push(
            `Nếu bạn đang nuôi con nhỏ hoặc cha/mẹ hết tuổi lao động đủ điều kiện, việc đăng ký người phụ thuộc sẽ giảm thêm ${iUser.formatVND(v.depDeduct)} thu nhập chịu thuế mỗi người/tháng.`,
          );
        } else {
          advice.push(
            "Lưu giữ chứng từ khấu trừ thuế TNCN cuối năm để thực hiện quyết toán thuế hoàn lại phần nộp thừa (nếu có).",
          );
        }

        return {
          mainLabel: "Lương Net thực nhận ước tính",
          mainValue: iUser.formatVND(net),
          breakdown: [
            {
              label: `Tiền đóng bảo hiểm (${v.insPct}%)`,
              value: iUser.formatVND(insurance),
            },
            {
              label: "Thu nhập tính thuế TNCN",
              value: iUser.formatVND(taxable),
            },
            { label: "Thuế TNCN tạm tính", value: iUser.formatVND(tax) },
          ],
          note: "Bạn có thể tự sửa mức lương đóng bảo hiểm và giảm trừ gia cảnh ngay ở khung bên trên.",
          warn: false,
          advice,
        };
      },
      understand: [
        "Giúp bạn biết số tiền thực tế về tài khoản sau khi trừ bảo hiểm bắt buộc (8% BHXH + 1.5% BHYT + 1% BHTN) và thuế TNCN.",
      ],
      source:
        "Luật Thuế TNCN & Luật BHXH Việt Nam (cho phép tự chỉnh mức giảm trừ và trần đóng BH)",
      checkedDate: "11/12/2026",
    },

    "thue-hay-mua-nha": {
      id: "thue-hay-mua-nha",
      title: "So sánh dòng tiền thuê nhà và mua nhà",
      shortDesc:
        "Đối chiếu chi phí tiền thuê mỗi tháng với tiền lãi vay và chi phí cơ hội vốn tự có.",
      fields: [
        {
          name: "rentMonthly",
          label: "Tiền thuê nhà tương đương (đ/tháng)",
          defaultValue: "8000000",
        },
        {
          name: "homePrice",
          label: "Giá mua căn nhà (đ)",
          defaultValue: "2500000000",
        },
        {
          name: "downPayment",
          label: "Vốn tự có trả trước (đ)",
          defaultValue: "800000000",
        },
        {
          name: "loanRate",
          label: "Lãi suất vay mua nhà (%/năm)",
          defaultValue: "9",
        },
        { name: "loanYears", label: "Thời hạn vay (năm)", defaultValue: "20" },
        {
          name: "savingsRate",
          label: "Lãi suất gửi tiết kiệm vốn tự có (%/năm)",
          defaultValue: "5.5",
        },
      ],
      calculate(v) {
        const loan = Math.max(0, v.homePrice - v.downPayment);
        const n = Math.max(1, Math.round(v.loanYears * 12));
        const rm = Math.max(0, v.loanRate) / 100 / 12;

        const emi =
          loan === 0
            ? 0
            : rm > 0
              ? (loan * rm * Math.pow(1 + rm, n)) / (Math.pow(1 + rm, n) - 1)
              : loan / n;
        const firstMonthInterest = loan * rm;
        const opportunityCost =
          Math.max(0, v.downPayment) * (Math.max(0, v.savingsRate) / 100 / 12);
        const unrecoverableBuyCost = firstMonthInterest + opportunityCost;
        const diff = unrecoverableBuyCost - v.rentMonthly;
        const downPct =
          v.homePrice > 0 ? (v.downPayment / v.homePrice) * 100 : 0;
        const warn = diff > v.rentMonthly * 0.5 || downPct < 30;

        const advice = warn
          ? [
              `Vốn tự có hiện chiếm ${iUser.formatNumber(downPct, 0)}% giá nhà và chi phí không thu hồi khi mua đang cao hơn tiền thuê ${iUser.formatVND(Math.max(0, diff))}/tháng.`,
              "Tiếp tục thuê nhà và đều đặn tích lũy phần chênh lệch cho tới khi vốn tự có đạt tối thiểu 30–40% giá trị căn nhà sẽ giúp giảm áp lực lãi vay đáng kể.",
            ]
          : [
              `Vốn tự có đạt ${iUser.formatNumber(downPct, 0)}% giá nhà là tỷ lệ khá an toàn; hãy đảm bảo khoản trả góp ${iUser.formatVND(emi)}/tháng không vượt quá 40–45% thu nhập gia đình.`,
              "Dự phòng thêm khoảng 2–3% giá trị nhà cho thuế phí sang tên, nội thất cơ bản và quỹ dự phòng 6 tháng trả nợ.",
            ];

        return {
          mainLabel: "Tổng tiền trả góp ngân hàng mỗi tháng",
          mainValue: iUser.formatVND(emi),
          breakdown: [
            {
              label: "Chi phí mất đi khi mua (lãi + cơ hội vốn)",
              value: iUser.formatVND(unrecoverableBuyCost),
            },
            {
              label: "Tiền thuê nhà mỗi tháng",
              value: iUser.formatVND(v.rentMonthly),
            },
            {
              label: "Chênh lệch chi phí không thu hồi/tháng",
              value:
                diff > 0
                  ? `Mua tốn hơn ${iUser.formatVND(diff)}`
                  : `Thuê tốn hơn ${iUser.formatVND(Math.abs(diff))}`,
            },
          ],
          note: "Phần gốc trả ngân hàng hằng tháng tích lũy vào tài sản của bạn, còn tiền lãi vay và tiền thuê nhà là chi phí mất đi.",
          warn,
          advice,
        };
      },
      understand: [
        "So sánh này giúp tách bạch phần trả gốc (tích sản) với phần chi phí mất đi thực sự mỗi tháng.",
      ],
      source:
        "Mô hình phân tích chi phí cơ hội thuê – mua (Rent vs Buy Cashflow Analysis)",
      checkedDate: "11/12/2026",
    },
  },
};

document.addEventListener("DOMContentLoaded", () => {
  iUser.initTopicPage(DOISONG_CONFIG);
});
