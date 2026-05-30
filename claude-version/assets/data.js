var CLINIC_DATA = {
  "config": {
    "meta": {
      "title": {
        "zh": "橘貓人格診斷所",
        "en": "Orange Cat Personality Clinic"
      },
      "subtitle": {
        "zh": "人生故障 16 型",
        "en": "16 Ways Your Life Stalls"
      }
    },
    "axes": [
      {
        "id": "engine",
        "name": {
          "zh": "引擎",
          "en": "Engine"
        },
        "poles": [
          "B",
          "T"
        ],
        "poleNames": {
          "B": {
            "zh": "起火型",
            "en": "Blaze"
          },
          "T": {
            "zh": "待機型",
            "en": "Tomorrow"
          }
        },
        "default": "T"
      },
      {
        "id": "battery",
        "name": {
          "zh": "電量",
          "en": "Battery"
        },
        "poles": [
          "M",
          "C"
        ],
        "poleNames": {
          "M": {
            "zh": "放電型",
            "en": "Magnet"
          },
          "C": {
            "zh": "省電型",
            "en": "Cave"
          }
        },
        "default": "C"
      },
      {
        "id": "navigation",
        "name": {
          "zh": "導航",
          "en": "Navigation"
        },
        "poles": [
          "A",
          "R"
        ],
        "poleNames": {
          "A": {
            "zh": "演算型",
            "en": "Analyst"
          },
          "R": {
            "zh": "隨緣型",
            "en": "Roll"
          }
        },
        "default": "A"
      },
      {
        "id": "containment",
        "name": {
          "zh": "收納",
          "en": "Containment"
        },
        "poles": [
          "K",
          "S"
        ],
        "poleNames": {
          "K": {
            "zh": "控場型",
            "en": "Keeper"
          },
          "S": {
            "zh": "漂流型",
            "en": "Spill"
          }
        },
        "default": "S"
      }
    ]
  },
  "ui": {
    "app_title": {
      "zh": "橘貓人格診斷所",
      "en": "Orange Cat Personality Clinic"
    },
    "app_subtitle": {
      "zh": "人生故障 16 型",
      "en": "16 Ways Your Life Stalls"
    },
    "clinic_tagline": {
      "zh": "院長已就座。診斷將如實進行，無關安慰。",
      "en": "The Director is seated. Diagnosis will be honest, not comforting."
    },
    "intro_body": {
      "zh": "本所共 12 題，請憑直覺作答，不要想太久——想太久本身就是一種症狀。完成後，橘貓醫師會給出你的故障型號。這不是醫療診斷，只是把你早就知道的事說出來。",
      "en": "Twelve questions. Answer on instinct; overthinking is itself a symptom. At the end, the Orange Cat Examiner issues your failure model. This is not a medical diagnosis—just your own behavior, read back to you."
    },
    "disclaimer": {
      "zh": "本測驗純屬娛樂，並非任何醫療、心理或專業診斷。如有不適，請去躺平，而非看本所。",
      "en": "For entertainment only. Not a medical, psychological, or professional diagnosis. If you feel seen, that is unfortunately the intended effect."
    },
    "start_button": {
      "zh": "開始診斷",
      "en": "Begin Diagnosis"
    },
    "lang_label": {
      "zh": "語言",
      "en": "Language"
    },
    "lang_zh": {
      "zh": "中文",
      "en": "中文"
    },
    "lang_en": {
      "zh": "English",
      "en": "English"
    },
    "question_progress": {
      "zh": "第 {n} 題，共 {total} 題",
      "en": "Question {n} of {total}"
    },
    "back_button": {
      "zh": "上一題",
      "en": "Back"
    },
    "next_button": {
      "zh": "下一題",
      "en": "Next"
    },
    "see_result_button": {
      "zh": "查看診斷",
      "en": "See Diagnosis"
    },
    "result_heading": {
      "zh": "診斷結果",
      "en": "Diagnosis"
    },
    "label_code": {
      "zh": "故障型號",
      "en": "Model Code"
    },
    "label_summary": {
      "zh": "一句話總結",
      "en": "In One Line"
    },
    "label_symptoms": {
      "zh": "臨床症狀",
      "en": "Symptoms"
    },
    "label_hidden_strength": {
      "zh": "隱藏優勢",
      "en": "Hidden Strength"
    },
    "label_main_risk": {
      "zh": "主要風險",
      "en": "Main Risk"
    },
    "label_excuses": {
      "zh": "常用藉口",
      "en": "Common Excuses"
    },
    "label_workaround": {
      "zh": "可行的對策",
      "en": "Workaround"
    },
    "label_compatibility": {
      "zh": "相容性",
      "en": "Compatibility"
    },
    "label_pairs_with": {
      "zh": "速配型號",
      "en": "Pairs With"
    },
    "label_clashes_with": {
      "zh": "相剋型號",
      "en": "Clashes With"
    },
    "label_examiner": {
      "zh": "院長講評",
      "en": "Examiner's Note"
    },
    "copy_button": {
      "zh": "複製結果",
      "en": "Copy Result"
    },
    "copied_toast": {
      "zh": "已複製。拿去給懂你的人看吧。",
      "en": "Copied. Show it to someone who already knew."
    },
    "restart_button": {
      "zh": "重新診斷",
      "en": "Restart"
    },
    "share_title": {
      "zh": "我的橘貓人格診斷",
      "en": "My Orange Cat Clinic Diagnosis"
    },
    "footer_note": {
      "zh": "橘貓人格診斷所　院長監製。本所不收掛號費，只收你的時間。",
      "en": "Orange Cat Personality Clinic, supervised by the Director. No fees—only your time."
    }
  },
  "questions": [
    {
      "id": "q1",
      "axis": "engine",
      "text": {
        "zh": "報告/表單下週才要交，現在的你？",
        "en": "A form is due next week. Right now, you are…"
      },
      "options": [
        {
          "text": {
            "zh": "先存進「之後再說」資料夾，那裡已經住了很多兄弟。",
            "en": "Filing it under \"later,\" which is already a crowded neighborhood."
          },
          "score": {
            "T": 2
          }
        },
        {
          "text": {
            "zh": "加進待辦清單，這樣就有在處理的感覺了。",
            "en": "Adding it to a to-do list, which feels almost like doing it."
          },
          "score": {
            "T": 1
          }
        },
        {
          "text": {
            "zh": "等死線逼近那股神聖的恐懼降臨，我才會真正啟動。",
            "en": "Waiting for the sacred dread of the deadline to switch me on."
          },
          "score": {
            "B": 2
          }
        },
        {
          "text": {
            "zh": "看一眼，記住它存在，然後關掉視窗。",
            "en": "Glancing at it, noting it exists, then closing the tab."
          },
          "score": {
            "B": 1
          }
        }
      ]
    },
    {
      "id": "q2",
      "axis": "battery",
      "text": {
        "zh": "群組丟出「今晚有人要來嗎？」，你？",
        "en": "The group chat asks, \"anyone free tonight?\" You…"
      },
      "options": [
        {
          "text": {
            "zh": "「好啊我來！」打完才想起這週已經滿到不行。",
            "en": "\"Yes I'm in!\" — typed before remembering this week is already full."
          },
          "score": {
            "M": 2
          }
        },
        {
          "text": {
            "zh": "已讀，心裡默默計算回家躺平的剩餘額度。",
            "en": "Read it, quietly calculating my remaining lie-on-the-floor budget."
          },
          "score": {
            "C": 1
          }
        },
        {
          "text": {
            "zh": "直接已讀不回，這就是我的回覆。",
            "en": "Leaving it on read — that silence is my RSVP."
          },
          "score": {
            "C": 2
          }
        },
        {
          "text": {
            "zh": "先說「再看看」，但其實八成會去。",
            "en": "Saying \"we'll see,\" while knowing I'll probably show up."
          },
          "score": {
            "M": 1
          }
        }
      ]
    },
    {
      "id": "q3",
      "axis": "navigation",
      "text": {
        "zh": "一群人站在路口問「吃什麼？」，你的角色是？",
        "en": "A group stalls at a corner asking \"where do we eat?\" Your role is…"
      },
      "options": [
        {
          "text": {
            "zh": "打開三個 app 比評分、比距離、比照片，大家慢慢餓死。",
            "en": "Opening three apps to compare ratings while everyone slowly starves."
          },
          "score": {
            "A": 2
          }
        },
        {
          "text": {
            "zh": "「都可以欸」——但其實我有意見，只是懶得查。",
            "en": "\"Anything's fine\" — I have opinions, just not the energy to research."
          },
          "score": {
            "R": 1
          }
        },
        {
          "text": {
            "zh": "隨便指一家，走錯了再說，反正會吃到東西。",
            "en": "Pointing at a place; if it's wrong we'll figure it out, we'll eat something."
          },
          "score": {
            "R": 2
          }
        },
        {
          "text": {
            "zh": "先問三個人的忌口、預算、心情，再開始煩惱。",
            "en": "Surveying everyone's diet, budget, and mood before I even start worrying."
          },
          "score": {
            "A": 1
          }
        }
      ]
    },
    {
      "id": "q4",
      "axis": "containment",
      "text": {
        "zh": "朋友臨時說「計畫改了，改去別的地方」，你內心？",
        "en": "A friend says \"plan changed, we're going somewhere else.\" Inside, you…"
      },
      "options": [
        {
          "text": {
            "zh": "表面冷靜，腦內已經重新排好整天的時間表三次。",
            "en": "Calm outside, while my brain reschedules the entire day three times."
          },
          "score": {
            "K": 2
          }
        },
        {
          "text": {
            "zh": "「喔好」——反正我本來也沒記住原本的計畫。",
            "en": "\"Oh okay\" — I hadn't really memorized the original plan anyway."
          },
          "score": {
            "S": 2
          }
        },
        {
          "text": {
            "zh": "嘴上說沒差，但默默確認一下有沒有人改了訊息。",
            "en": "Saying it's fine, while quietly double-checking who moved what."
          },
          "score": {
            "K": 1
          }
        },
        {
          "text": {
            "zh": "跟著走就好，反正每天本來就是隨風飄。",
            "en": "Just drifting along; most days are improvised anyway."
          },
          "score": {
            "S": 1
          }
        }
      ]
    },
    {
      "id": "q5",
      "axis": "engine",
      "text": {
        "zh": "那個「我一直想開始」的計畫，目前進度？",
        "en": "That project you've \"been meaning to start\" — current status?"
      },
      "options": [
        {
          "text": {
            "zh": "已經買好相關裝備，光是擁有它們就很有成就感。",
            "en": "I bought the gear; owning it feels like progress already."
          },
          "score": {
            "T": 1
          }
        },
        {
          "text": {
            "zh": "等一個「狀態剛剛好」的完美早晨，至今尚未出現。",
            "en": "Waiting for the perfect morning when conditions align. Still waiting."
          },
          "score": {
            "T": 2
          }
        },
        {
          "text": {
            "zh": "還沒開始，但只要有人設個死線，我立刻全速衝刺。",
            "en": "Not started — but give me a deadline and I'll sprint at full speed."
          },
          "score": {
            "B": 2
          }
        },
        {
          "text": {
            "zh": "每次都是「等忙完這陣子」，而這陣子永遠在續約。",
            "en": "It's always \"after this busy stretch,\" and the stretch keeps renewing."
          },
          "score": {
            "B": 1
          }
        }
      ]
    },
    {
      "id": "q6",
      "axis": "navigation",
      "text": {
        "zh": "要買一個沒用過的小東西，你的流程是？",
        "en": "Buying some small thing you've never owned. Your process is…"
      },
      "options": [
        {
          "text": {
            "zh": "看完 47 篇開箱、比價三天，最後忘記自己要買什麼。",
            "en": "47 reviews and three days of price-checks later, I forget what I needed."
          },
          "score": {
            "A": 2
          }
        },
        {
          "text": {
            "zh": "看哪個順眼就買，壞了再說，人生哪有那麼多功課。",
            "en": "I buy whatever looks fine; if it breaks, we'll deal with it then."
          },
          "score": {
            "R": 2
          }
        },
        {
          "text": {
            "zh": "大致掃一眼評分，差不多就下單，沒空研究到底。",
            "en": "A quick glance at the stars, then checkout — no deep dive today."
          },
          "score": {
            "R": 1
          }
        },
        {
          "text": {
            "zh": "先列好一個比較表，雖然欄位永遠填不完。",
            "en": "I make a comparison table, though the columns are never finished."
          },
          "score": {
            "A": 1
          }
        }
      ]
    },
    {
      "id": "q7",
      "axis": "containment",
      "text": {
        "zh": "此刻你的房間/桌面，最誠實的描述是？",
        "en": "The most honest description of your room/desk right now is…"
      },
      "options": [
        {
          "text": {
            "zh": "「我有自己的系統」，但只有我（有時候）找得到東西。",
            "en": "\"I have a system\" — findable only by me, and only sometimes."
          },
          "score": {
            "S": 2
          }
        },
        {
          "text": {
            "zh": "東西都有固定位置，移錯一格我會渾身不對勁。",
            "en": "Everything has a fixed spot; one item out of place feels physically wrong."
          },
          "score": {
            "K": 2
          }
        },
        {
          "text": {
            "zh": "表面看起來還行，抽屜千萬不要打開。",
            "en": "Looks okay on the surface; do not, under any circumstances, open the drawer."
          },
          "score": {
            "S": 1
          }
        },
        {
          "text": {
            "zh": "大致整齊，但我偷偷貼了標籤，免得有人亂放。",
            "en": "Mostly tidy, with secret labels so nobody dares rearrange it."
          },
          "score": {
            "K": 1
          }
        }
      ]
    },
    {
      "id": "q8",
      "axis": "battery",
      "text": {
        "zh": "連續社交一整週後的週末，你？",
        "en": "After a full week of socializing, your weekend is…"
      },
      "options": [
        {
          "text": {
            "zh": "又答應了三個約，因為當下實在說不出「不行」。",
            "en": "Three more plans, because \"no\" wouldn't come out of my mouth."
          },
          "score": {
            "M": 2
          }
        },
        {
          "text": {
            "zh": "提前把所有邀約婉拒，週末是我的閉關時段。",
            "en": "Pre-declining everything; the weekend is my sealed-cave era."
          },
          "score": {
            "C": 2
          }
        },
        {
          "text": {
            "zh": "留一個小約會去，其他時間關機回血。",
            "en": "Keeping one small outing, powering down for the rest to recharge."
          },
          "score": {
            "C": 1
          }
        },
        {
          "text": {
            "zh": "答應了，但到了現場才發現自己整個人已經沒電。",
            "en": "I said yes, then arrived and realized my battery hit zero."
          },
          "score": {
            "M": 1
          }
        }
      ]
    },
    {
      "id": "q9",
      "axis": "engine",
      "text": {
        "zh": "工作/作業真正完成的那一刻，通常長什麼樣？",
        "en": "When the work actually gets done, it usually looks like…"
      },
      "options": [
        {
          "text": {
            "zh": "截止前那一夜，腎上腺素與後悔同時爆發，效率驚人。",
            "en": "The night before — adrenaline and regret peak, output is incredible."
          },
          "score": {
            "B": 2
          }
        },
        {
          "text": {
            "zh": "在最後一刻交出去，並對天發誓下次一定提早。",
            "en": "Submitting at the buzzer, swearing to start early next time."
          },
          "score": {
            "B": 1
          }
        },
        {
          "text": {
            "zh": "其實還沒做完，我正在「準備要開始」的準備階段。",
            "en": "It isn't done; I'm in the preparing-to-prepare-to-start phase."
          },
          "score": {
            "T": 2
          }
        },
        {
          "text": {
            "zh": "已經想好整套步驟，只差動手這個小細節。",
            "en": "I've planned every step; the only missing detail is doing it."
          },
          "score": {
            "T": 1
          }
        }
      ]
    },
    {
      "id": "q10",
      "axis": "navigation",
      "text": {
        "zh": "後來發現自己的選擇選錯了，你的反應是？",
        "en": "You realize you picked wrong. Your reaction is…"
      },
      "options": [
        {
          "text": {
            "zh": "馬上回頭翻查當初哪一篇評論騙了我，要追究到底。",
            "en": "Immediately re-reading which review lied to me; there will be accountability."
          },
          "score": {
            "A": 2
          }
        },
        {
          "text": {
            "zh": "聳聳肩，「啊就這樣囉」，下一個。",
            "en": "A shrug, \"eh, it is what it is,\" next."
          },
          "score": {
            "R": 2
          }
        },
        {
          "text": {
            "zh": "安慰自己「至少有試過」，然後完全不放在心上。",
            "en": "\"At least I tried,\" then I genuinely never think about it again."
          },
          "score": {
            "R": 1
          }
        },
        {
          "text": {
            "zh": "認真檢討整個決策流程，列出下次的改進清單。",
            "en": "Conducting a full post-mortem with an improvement list for next time."
          },
          "score": {
            "A": 1
          }
        }
      ]
    },
    {
      "id": "q11",
      "axis": "battery",
      "text": {
        "zh": "平日傍晚，朋友突然敲「現在出來一下？」，你？",
        "en": "A weekday evening, a friend pings \"come out for a bit?\" You…"
      },
      "options": [
        {
          "text": {
            "zh": "「來啊！」立刻換衣服，明天的自己再去面對後果。",
            "en": "\"Coming!\" — already changing clothes, tomorrow-me can deal with it."
          },
          "score": {
            "M": 2
          }
        },
        {
          "text": {
            "zh": "看著訊息，身體已經更深地陷進沙發裡。",
            "en": "Reading it as my body sinks one inch deeper into the couch."
          },
          "score": {
            "C": 2
          }
        },
        {
          "text": {
            "zh": "「今天有點累欸」，雖然其實也沒做什麼。",
            "en": "\"Bit tired today,\" despite having done approximately nothing."
          },
          "score": {
            "C": 1
          }
        },
        {
          "text": {
            "zh": "猶豫一下還是去了，反正拒絕別人比累更難受。",
            "en": "Hesitating, then going — saying no is heavier than being tired."
          },
          "score": {
            "M": 1
          }
        }
      ]
    },
    {
      "id": "q12",
      "axis": "containment",
      "text": {
        "zh": "你用什麼方式記住「該做的事」？",
        "en": "How do you keep track of things you need to do?"
      },
      "options": [
        {
          "text": {
            "zh": "全部記在腦袋裡，這套系統的唯一缺點是會當機。",
            "en": "All in my head — a system whose only flaw is that it crashes."
          },
          "score": {
            "S": 2
          }
        },
        {
          "text": {
            "zh": "寫了清單，分三種顏色、兩個 app，還有備份的備份。",
            "en": "A list, in three colors, two apps, with a backup of the backup."
          },
          "score": {
            "K": 2
          }
        },
        {
          "text": {
            "zh": "隨手寫在某張紙上，那張紙現在不知道在哪裡。",
            "en": "Jotted on some paper, the current location of which is unknown."
          },
          "score": {
            "S": 1
          }
        },
        {
          "text": {
            "zh": "有一份主清單，每天早上重抄一次才安心。",
            "en": "One master list I rewrite each morning just to feel safe."
          },
          "score": {
            "K": 1
          }
        }
      ]
    }
  ],
  "results": {
    "BMAK": {
      "name": {
        "zh": "消防隊長級 24 小時待命研究室",
        "en": "The On-Call Fire Chief, Researching"
      },
      "summary": {
        "zh": "答應所有人、研究到最後一刻、然後在死線前一夜用完美計畫把火撲滅。",
        "en": "Says yes to everyone, researches until the deadline, then puts out the fire overnight with a flawless plan."
      },
      "symptoms": [
        {
          "zh": "別人開口求助時你已經點頭，行事曆卻一格空位都沒有。",
          "en": "You've already nodded yes; your calendar has zero empty slots to put it in."
        },
        {
          "zh": "每件事都有命名規則、子資料夾與備案，但工作要到死線當晚才真正開始。",
          "en": "Everything has a naming convention, subfolders, and a backup plan — and none of it starts until the night before."
        },
        {
          "zh": "為了一個小決定開了滿滿一排分頁，再把分頁分類存進書籤夾。",
          "en": "You open a wall of tabs for one small decision, then sort the tabs into bookmark folders."
        },
        {
          "zh": "計畫被臨時改動時，你會先崩潰三十秒，再立刻做一份新的甘特圖。",
          "en": "When the plan changes last minute, you panic for thirty seconds, then build a fresh Gantt chart."
        },
        {
          "zh": "你同時是組裡最可靠和最晚交件的那個人。",
          "en": "You're simultaneously the most dependable person and the last one to hand things in."
        }
      ],
      "hidden_strength": {
        "zh": "危機來臨時，你的過度準備突然全部變成資產，沒人比你更會收尾。",
        "en": "When the crisis hits, all that over-preparation suddenly pays off — nobody closes a job cleaner than you."
      },
      "main_risk": {
        "zh": "你把研究和接案當成行動本身，結果同時超載又遲交，還假裝這都在掌控之中。",
        "en": "You mistake researching and accepting tasks for doing them, so you end up overbooked, late, and pretending it's all under control."
      },
      "common_excuses": [
        {
          "zh": "我先把資料整理好就開始。",
          "en": "I'll start as soon as I finish organizing the materials."
        },
        {
          "zh": "沒問題，我排得進去。",
          "en": "No problem, I can fit that in."
        },
        {
          "zh": "我壓力下表現比較好。",
          "en": "I actually work better under pressure."
        }
      ],
      "workaround": {
        "zh": "接任何新事情前，先在行事曆刪掉一件舊的。研究時間設鬧鐘，響了就動手，不准再開分頁。",
        "en": "Before accepting anything new, delete something old from your calendar first. Set a timer for research; when it rings, start the work — no new tabs."
      },
      "compatibility": {
        "pairs_with": "TCRS",
        "clashes_with": "BMRS",
        "note": {
          "zh": "TCRS 的全面擺爛剛好抵銷你的過度控場，你們合起來接近一個正常人。BMRS 跟你一樣最後一刻才動、又什麼都答應，但他連計畫都懶得做，看著他你會血壓上升。",
          "en": "TCRS's total drift cancels out your control habit; together you almost form one functional adult. BMRS shares your last-minute, say-yes wiring but won't even make a plan — watching them spikes your blood pressure."
        }
      },
      "examiner_comment": {
        "zh": "你不是有條理，你只是把焦慮分了類。",
        "en": "You're not organized. You just alphabetized the anxiety."
      }
    },
    "BMAS": {
      "name": {
        "zh": "堆滿便利貼的最後一夜衝刺手",
        "en": "The Sticky-Note Avalanche, Sprinting at Midnight"
      },
      "summary": {
        "zh": "答應所有人、研究到天荒地老、住在一片混亂裡，最後一夜靠腎上腺素把它全變出來。",
        "en": "Says yes to everyone, researches forever, lives in chaos, and conjures it all up overnight on pure adrenaline."
      },
      "symptoms": [
        {
          "zh": "桌面有一百個未命名檔案，你堅稱「我知道每個在哪」。",
          "en": "A hundred files named 'Untitled,' and you swear you know where each one is."
        },
        {
          "zh": "為了選個方案查了三天，做的還是最後一刻冒出來的那個。",
          "en": "You researched the options for three days, then did the one that occurred to you at the last second."
        },
        {
          "zh": "答應幫忙的事跟自己的死線堆在同一晚，全部一起燒。",
          "en": "The favors you said yes to and your own deadline all catch fire on the same night."
        },
        {
          "zh": "你有一套「系統」，但只存在於你腦中，而且會隨時改版。",
          "en": "You have a 'system,' but it lives only in your head and updates without notice."
        },
        {
          "zh": "找東西的時間，比那件事本身還久。",
          "en": "Finding the thing takes longer than the thing itself."
        }
      ],
      "hidden_strength": {
        "zh": "在資訊爆炸又一團亂的最後關頭，你能憑直覺撈出剛好夠用的那一塊，照樣交得出來。",
        "en": "Buried in chaos and overload at the eleventh hour, you can fish out exactly the piece you need and still deliver."
      },
      "main_risk": {
        "zh": "研究、混亂與來者不拒三方夾殺，你永遠在找東西、永遠在補火，永遠差一點。",
        "en": "Squeezed between research, clutter, and never saying no, you're forever searching, forever firefighting, forever just short."
      },
      "common_excuses": [
        {
          "zh": "我等一下就整理。",
          "en": "I'll tidy it up in a bit."
        },
        {
          "zh": "我再查一個就決定。",
          "en": "Let me look up one more thing, then I'll decide."
        },
        {
          "zh": "亂中有序啦，你不懂。",
          "en": "It's organized chaos, you wouldn't get it."
        }
      ],
      "workaround": {
        "zh": "只留一個寫待辦的地方，其他全丟掉。決定前限自己查三個來源，到了就選，不准再開。",
        "en": "Keep exactly one place for your to-dos and trash the rest. Cap research at three sources, then pick — no more opening."
      },
      "compatibility": {
        "pairs_with": "BCRK",
        "clashes_with": "TMRK",
        "note": {
          "zh": "BCRK 會幫你關掉多餘分頁、把檔案命名好，而且不會再丟新工作給你。TMRK 想替你排計畫、貼標籤，但他自己永遠明天才開始，你們會在原地互相等到天荒地老。",
          "en": "BCRK will close your spare tabs, name your files, and stop dumping new work on you. TMRK wants to plan and label your life but never starts until tomorrow — you'll wait on each other forever."
        }
      },
      "examiner_comment": {
        "zh": "你說亂中有序，地板上的東西可不這麼想。",
        "en": "You call it organized chaos. The floor disagrees."
      }
    },
    "BMRK": {
      "name": {
        "zh": "擲硬幣的危機控場總指揮",
        "en": "The Coin-Flipping Crisis Commander"
      },
      "summary": {
        "zh": "答應所有人、憑感覺秒做決定、把一切排得整整齊齊，然後在死線前才開工救火。",
        "en": "Says yes to everyone, decides on a whim, keeps it all neatly arranged, then waits for the deadline to start firefighting."
      },
      "symptoms": [
        {
          "zh": "五秒就拍板，再花兩小時做表格證明這個決定很合理。",
          "en": "You decide in five seconds, then spend two hours building a spreadsheet to justify it."
        },
        {
          "zh": "行事曆漂亮到像作品，但每格都是別人拜託你的事。",
          "en": "Your calendar is a work of art, and every block is a favor for someone else."
        },
        {
          "zh": "計畫一改你就地震，雖然原計畫本來就是你隨手丟硬幣定的。",
          "en": "A changed plan is a small earthquake, even though you set the original plan by coin flip."
        },
        {
          "zh": "事情總拖到最後才動，但動起來分秒按表操課。",
          "en": "You start everything at the last minute, then execute on a precise schedule."
        },
        {
          "zh": "你討厭意外，卻又用最隨興的方式做每一個決定。",
          "en": "You hate surprises, yet you make every decision in the most impulsive way possible."
        }
      ],
      "hidden_strength": {
        "zh": "火燒眉毛時你能瞬間拍板、立刻排程，把一團亂局指揮得井然有序。",
        "en": "When things are on fire, you can call the shot instantly and schedule the chaos into order on the spot."
      },
      "main_risk": {
        "zh": "你用感覺做決定、卻用控制收尾，於是常常在死線前拼命整理一個一開始就選錯的方向。",
        "en": "You decide by vibe but manage by control, so you often spend the deadline meticulously organizing a direction that was wrong from the start."
      },
      "common_excuses": [
        {
          "zh": "我覺得這樣比較對，等等再說為什麼。",
          "en": "This just feels right; I'll explain why later."
        },
        {
          "zh": "交給我，我會排好。",
          "en": "Leave it to me, I'll get it sorted."
        },
        {
          "zh": "快到了我自然就有效率。",
          "en": "I get efficient once it's almost due."
        }
      ],
      "workaround": {
        "zh": "做完直覺決定後，給自己十分鐘冷靜檢查再公告，不要立刻排成不能動的計畫。重要的事提前一天動工。",
        "en": "After a gut decision, sit on it ten minutes before announcing — don't lock it into an unchangeable plan immediately. For anything that matters, start one day early."
      },
      "compatibility": {
        "pairs_with": "TCAS",
        "clashes_with": "TMAK",
        "note": {
          "zh": "TCAS 慢、被動、不在乎細節，剛好讓你的急性子和控制慾有發揮空間，又不會跟你搶方向盤。TMAK 跟你一樣要掌控全局，但他永遠在分析、永遠不開始，兩個控場狂會為了誰來排計畫吵起來。",
          "en": "TCAS is slow, passive, and detail-indifferent — they give your urgency and control somewhere to land without fighting for the wheel. TMAK also wants to run the show but is forever analyzing and never starting; two control freaks will fight over who makes the plan."
        }
      },
      "examiner_comment": {
        "zh": "你用擲硬幣決定，再花一整晚把硬幣的決定排得有模有樣。",
        "en": "You decide by coin flip, then spend all night making the coin look professional."
      }
    },
    "BMRS": {
      "name": {
        "zh": "順其自然失火救援隊",
        "en": "The Go-With-The-Flow Fire Brigade"
      },
      "summary": {
        "zh": "答應所有人、憑感覺亂決定、放任一切漂流，最後一刻才驚醒衝去救火。",
        "en": "Says yes to everyone, decides by vibes, lets everything drift, then bolts awake at the last minute to fight the fire."
      },
      "symptoms": [
        {
          "zh": "答應的時候很爽快，到期那天才想起來自己答應過。",
          "en": "You say yes with great enthusiasm, then remember you said yes on the day it's due."
        },
        {
          "zh": "決定靠擲筊、計畫靠運氣、收尾靠死線。",
          "en": "Decisions by coin, plans by luck, finishes by deadline."
        },
        {
          "zh": "你沒有待辦清單，你有一種「應該還記得吧」的信念。",
          "en": "You don't have a to-do list. You have a faith that you'll probably remember."
        },
        {
          "zh": "東西到處都是，但你說「需要的時候自然會出現」。",
          "en": "Your stuff is everywhere, but you insist 'it'll turn up when I need it.'"
        },
        {
          "zh": "一切到最後一刻才合體，而且常常還真的合體了。",
          "en": "Everything comes together at the last possible second, and somehow it often does."
        }
      ],
      "hidden_strength": {
        "zh": "沒有計畫、沒有條理、沒有時間，你照樣能臨場接住一切，靈活到讓人嫉妒。",
        "en": "No plan, no order, no time — and you still catch everything on the fly, with a flexibility that's almost annoying."
      },
      "main_risk": {
        "zh": "四個「之後再說」疊在一起，總有一天死線、人情、混亂同時到期，你一個都接不住。",
        "en": "Four versions of 'later' stacked together — eventually the deadline, the favors, and the chaos all come due at once, and you catch none of them."
      },
      "common_excuses": [
        {
          "zh": "急什麼，火還沒燒到我這。",
          "en": "What's the rush, the fire hasn't reached me yet."
        },
        {
          "zh": "我隨便都可以，你決定。",
          "en": "I'm easy, you pick."
        },
        {
          "zh": "我最後一定弄得完，每次都這樣。",
          "en": "I always pull it off in the end, I always do."
        }
      ],
      "workaround": {
        "zh": "答應任何事的當下，立刻寫進手機一個地方，並設一個比死線早一天的提醒。別再相信記憶。",
        "en": "The moment you say yes, write it in one place on your phone and set a reminder one day before the deadline. Stop trusting your memory."
      },
      "compatibility": {
        "pairs_with": "TCAK",
        "clashes_with": "BMAK",
        "note": {
          "zh": "TCAK 慢條斯理、會分析、會控場，剛好幫你把漂流的東西接住、排好、提早做完。BMAK 跟你一樣最後一刻才動、又來者不拒，但他要求一切井然有序，看到你的混亂會當場短路。",
          "en": "TCAK is slow, analytical, and controlling — exactly the person to catch your drift, sort it, and finish it early. BMAK shares your last-minute, say-yes habits but demands total order; your chaos will short-circuit them on sight."
        }
      },
      "examiner_comment": {
        "zh": "你不是運氣好，你只是還沒遇到一次來不及救的火。",
        "en": "You're not lucky. You just haven't met the fire you couldn't outrun yet."
      }
    },
    "BCAK": {
      "name": {
        "zh": "閉門推演型 — 末班車總工程師",
        "en": "The Sealed-Room Strategist"
      },
      "summary": {
        "zh": "獨自關起門來研究到最後一刻，然後在死線前用一套精密計畫衝刺。",
        "en": "Hibernates, researches alone, then executes a flawless plan in the final hour."
      },
      "symptoms": [
        {
          "zh": "邀約一律先婉拒，把人和時間都省下來給「之後要做的大事」。",
          "en": "Declines invitations on reflex, banking the time for the big task you'll start later."
        },
        {
          "zh": "為一件還沒開始的事準備了三套計畫、五份清單和兩個備案資料夾。",
          "en": "Has three plans, five checklists, and two backup folders for a task not yet begun."
        },
        {
          "zh": "前面幾週都在「整理資料」，真正動手是死線前那一晚。",
          "en": "Spends weeks 'organizing materials,' does the actual work the night before."
        },
        {
          "zh": "計畫一變動就要全部重排，但你寧願自己一個人重排。",
          "en": "A changed plan triggers a full re-sort — which you'd rather do alone, in silence."
        }
      ],
      "hidden_strength": {
        "zh": "壓力來了你不慌：你早就把每條路都查過，只是一直沒走。",
        "en": "Pressure doesn't rattle you — you've already mapped every route, just never walked one."
      },
      "main_risk": {
        "zh": "準備到最後一刻才上工，留給執行的時間，剛好不夠你那套完美計畫用。",
        "en": "By the time you start, there's just barely too little time for the perfect plan you built."
      },
      "common_excuses": [
        {
          "zh": "我還在查資料，查完馬上開始。",
          "en": "I'm still doing research — I'll start the second I'm done."
        },
        {
          "zh": "我自己弄比較快，不用約人。",
          "en": "It's faster if I just handle it myself, no need to involve anyone."
        },
        {
          "zh": "等我把計畫排好就一定來得及。",
          "en": "Once the plan's locked in, there's definitely enough time."
        }
      ],
      "workaround": {
        "zh": "把死線往前訂三天當作真正的死線，並規定查資料只能查到那天為止。",
        "en": "Set a fake deadline three days early and treat it as real; research stops on that day, period."
      },
      "compatibility": {
        "pairs_with": "TMRS",
        "clashes_with": "TCRS",
        "note": {
          "zh": "漂流的隨緣者逼你別再排計畫，反而讓你動起來；但全面擺爛的 TCRS 連被你推都懶得動，你的精密計畫遇上他的徹底放空，只會空轉。",
          "en": "A drifting free-spirit forces you off the spreadsheet and into motion; but a total-drift TCRS won't even budge when you push — your precise plan spins its wheels against their complete blankness."
        }
      },
      "examiner_comment": {
        "zh": "你不是準備好了，你只是研究到最後一刻才被迫開始。",
        "en": "You weren't ready. You just researched until the deadline made you start."
      }
    },
    "BCAS": {
      "name": {
        "zh": "資料堆積型 — 分頁囤積戶",
        "en": "The Open-Tabs Hermit"
      },
      "summary": {
        "zh": "閉關開了一堆分頁研究，最後在死線前的混亂裡硬擠出成果。",
        "en": "Holes up, opens 47 tabs, and salvages a result from the chaos at the deadline."
      },
      "symptoms": [
        {
          "zh": "社交邀約先拒，把整段時間留給「之後要好好研究的事」。",
          "en": "Turns down plans early to protect time for the thing you'll properly research later."
        },
        {
          "zh": "為了一個決定開了四十七個分頁，一個都還沒讀完。",
          "en": "Opened 47 tabs to make one decision; finished reading none of them."
        },
        {
          "zh": "你說你有一套整理系統，那套系統就是「等等再說」。",
          "en": "You claim you have a filing system. The system is 'later.'"
        },
        {
          "zh": "真正動工是死線那晚，從一堆未命名的檔案裡翻出能用的版本。",
          "en": "Real work happens the final night, dug out from a pile of files named 'untitled (3).'"
        }
      ],
      "hidden_strength": {
        "zh": "你能在一片亂中迅速找到那個剛好夠用的答案，且毫不留戀其他四十六個分頁。",
        "en": "You can grab the one good-enough answer from the mess fast, and abandon the other 46 tabs without grief."
      },
      "main_risk": {
        "zh": "查了一堆、存了一堆、整理了零，到頭來決定是死線替你下的。",
        "en": "Endless research, zero filing — in the end the deadline makes the decision for you."
      },
      "common_excuses": [
        {
          "zh": "我只是還沒整理好，東西其實都在。",
          "en": "I just haven't organized it yet — it's all there somewhere."
        },
        {
          "zh": "再讓我比較一下這幾個就決定。",
          "en": "Let me just compare these few more options and then I'll decide."
        },
        {
          "zh": "我有我的系統啦。",
          "en": "I have my own system, okay."
        }
      ],
      "workaround": {
        "zh": "給研究設一個十五分鐘的鬧鐘，鈴響就用當下手上最好的選項，分頁全關。",
        "en": "Put a 15-minute timer on research; when it rings, go with the best option you have and close every tab."
      },
      "compatibility": {
        "pairs_with": "BCRK",
        "clashes_with": "TCAK",
        "note": {
          "zh": "BCRK 會收拾、會替你下決定，能撐住你的亂；TCAK 跟你一樣卡在研究階段、誰也不肯先交件，只是他的資料夾比較整齊，兩個人會一起卡到天荒地老。",
          "en": "BCRK tidies up and makes the call for you, steadying your chaos; TCAK is stuck in the same research phase and won't ship first either — just with tidier folders. The two of you stall together indefinitely."
        }
      },
      "examiner_comment": {
        "zh": "四十七個分頁，零個決定。死線剛幫你關掉了四十六個。",
        "en": "47 tabs, zero decisions. The deadline just closed 46 of them for you."
      }
    },
    "BCRK": {
      "name": {
        "zh": "省電壓哨型 — 隨緣總管",
        "en": "The Last-Minute Controller"
      },
      "summary": {
        "zh": "平時關機省電、憑感覺決定，卻又堅持要照自己的方式掌控全局——只是要等到死線才動。",
        "en": "Powers down, decides on vibes, yet insists on controlling everything — but only acts at the deadline."
      },
      "symptoms": [
        {
          "zh": "邀約先拒，獨處充電，把社交當成需要預約的耗電行為。",
          "en": "Declines invites, recharges alone, treats socializing as a scheduled drain."
        },
        {
          "zh": "決定怎麼做憑直覺，但「怎麼執行」一定要照你的規矩來。",
          "en": "Decides by gut, but the execution must follow your rules exactly."
        },
        {
          "zh": "明明沒怎麼規劃，計畫被別人改動時你照樣會地震。",
          "en": "Barely planned anything, yet still quakes when someone changes the plan."
        },
        {
          "zh": "前面都在省電，死線一到才用蠻力把局面收拾乾淨。",
          "en": "Conserves energy until the deadline, then brute-forces everything into order."
        }
      ],
      "hidden_strength": {
        "zh": "你能快速拍板又能立刻接管現場：決定憑感覺，落地卻有人盯。",
        "en": "You call the shot fast and seize control instantly — gut decision, supervised landing."
      },
      "main_risk": {
        "zh": "用直覺決定、用控制收尾，中間沒人查證，於是你常常很有條理地往牆上撞。",
        "en": "Decide on vibes, enforce with control, verify nothing in between — so you march very tidily into the wall."
      },
      "common_excuses": [
        {
          "zh": "我覺得這樣就對了，照我的來就好。",
          "en": "I just feel like this is right — let's just do it my way."
        },
        {
          "zh": "我今天沒電，這個之後再處理。",
          "en": "I'm out of battery today, I'll deal with it later."
        },
        {
          "zh": "計畫是這樣定的，不要臨時改。",
          "en": "This is how we planned it, don't change it at the last minute."
        }
      ],
      "workaround": {
        "zh": "拍板前給自己一個問題：「如果這是錯的，我幾號會發現？」答不出來就先別省電，先查。",
        "en": "Before you commit, ask: 'If this is wrong, what day do I find out?' If you can't answer, research before you hibernate."
      },
      "compatibility": {
        "pairs_with": "TMAS",
        "clashes_with": "TMRS",
        "note": {
          "zh": "TMAS 會幫你查證又不搶你方向盤，正好補上你不查證的洞；TMRS 對什麼都隨緣、轉頭就忘，你那套「照我的規矩來」會直接撞上他的一個聳肩。",
          "en": "TMAS fact-checks without grabbing the wheel, filling the gap where you verify nothing; TMRS shrugs at everything and forgets it by tomorrow, so your 'do it my way' slams straight into their shrug."
        }
      },
      "examiner_comment": {
        "zh": "你靠感覺做決定，然後要求現實照你的規矩執行。現實很少配合。",
        "en": "You decide by feel, then demand reality follow your rules. Reality rarely complies."
      }
    },
    "BCRS": {
      "name": {
        "zh": "佛系待機型 — 漂流壓哨手",
        "en": "The Drifting Sprinter"
      },
      "summary": {
        "zh": "關機省電、隨緣決定、放任一切漂流，直到死線才突然衝刺。",
        "en": "Powered down, decides on a coin flip, drifts freely — then sprints at the deadline."
      },
      "symptoms": [
        {
          "zh": "邀約先婉拒，獨處省電，「我那天可能沒空」其實是「我想待在家」。",
          "en": "Pre-declines invites to save battery; 'I might be busy that day' means 'I want to stay home.'"
        },
        {
          "zh": "決定全憑當下感覺，沒有計畫，也沒打算有計畫。",
          "en": "Decides purely on the moment's vibe — no plan, no intention of having one."
        },
        {
          "zh": "東西散在各處，你說你知道每樣在哪，通常猜對一半。",
          "en": "Stuff is everywhere; you swear you know where it all is, and you're right about half the time."
        },
        {
          "zh": "整段時間都在漂流，直到死線那晚才奇蹟般生出成果。",
          "en": "Drifts the whole way until, miraculously, the deadline night produces a result."
        }
      ],
      "hidden_strength": {
        "zh": "你幾乎對任何意外都免疫：沒計畫可打亂，沒期待可落空，壓力來了照樣現場生出辦法。",
        "en": "You're nearly immune to disruption — no plan to ruin, no expectation to dash, and you improvise fine under pressure."
      },
      "main_risk": {
        "zh": "省電加隨緣加漂流，等於沒有任何東西在替你接住事情，最後全靠死線那一夜的運氣。",
        "en": "Low battery plus vibes plus drift means nothing is catching anything — it all rides on one lucky deadline night."
      },
      "common_excuses": [
        {
          "zh": "我電量不夠，這個之後再說。",
          "en": "I don't have the battery for this right now, later."
        },
        {
          "zh": "我那天再看狀況。",
          "en": "I'll see how I feel on the day."
        },
        {
          "zh": "東西都在，我只是還沒整理。",
          "en": "It's all here, I just haven't tidied up yet."
        }
      ],
      "workaround": {
        "zh": "每件事只要做一個動作：把死線寫在一個你每天都會看到的地方。其他隨你漂。",
        "en": "Do one single thing per task: write the deadline somewhere you'll see daily. Drift on everything else."
      },
      "compatibility": {
        "pairs_with": "TMAK",
        "clashes_with": "TCRK",
        "note": {
          "zh": "TMAK 有計畫又樂於收拾，正好兜住你的漂流；TCRK 想掌控一切卻又懶得決定，你的隨緣會直接踩爆他那條控場神經。",
          "en": "TMAK is planful and happy to tidy, catching your drift; TCRK wants to control everything but won't actually decide, so your shrug stomps straight on their control nerve."
        }
      },
      "examiner_comment": {
        "zh": "你省了一整週的電，全花在死線那一夜還不夠。",
        "en": "You saved up a whole week of battery and still drained it all in one deadline night."
      }
    },
    "TMAK": {
      "name": {
        "zh": "待機型總策劃",
        "en": "The Standby Mastermind"
      },
      "summary": {
        "zh": "幫所有人做好了萬全計畫，唯獨自己的事永遠明天開始。",
        "en": "Has a flawless plan for everyone else's life and has not started its own."
      },
      "symptoms": [
        {
          "zh": "別人的活動行程表做得鉅細靡遺，自己的待辦清單停在去年。",
          "en": "Builds a minute-by-minute itinerary for the group trip; own to-do list is from last year."
        },
        {
          "zh": "答應幫忙時很果斷，輪到自己出發時開始研究「最佳起步方式」。",
          "en": "Says yes to helping instantly, then researches the optimal way to begin own task."
        },
        {
          "zh": "計畫只要被改一格就需要重新整理整個檔案夾，順便把自己的事再延一天。",
          "en": "One change to the plan triggers a full re-sort of the folder, and another day's delay."
        },
        {
          "zh": "標籤、顏色、分類都齊全，唯一缺的是「已開始」這個狀態。",
          "en": "Labels, colors, categories all in place; the only missing status is 'started.'"
        }
      ],
      "hidden_strength": {
        "zh": "在替別人收拾局面這件事上，是真的有條有理、靠得住。",
        "en": "When organizing other people's chaos, genuinely thorough and dependable."
      },
      "main_risk": {
        "zh": "把整理計畫當成已經完成，自己的人生卻一直卡在開機畫面。",
        "en": "Mistakes planning for progress while own life stays stuck on the loading screen."
      },
      "common_excuses": [
        {
          "zh": "我先把架構排好，明天就正式開始。",
          "en": "Let me set up the structure first, then I'll really start tomorrow."
        },
        {
          "zh": "我只是想等一切都準備到位。",
          "en": "I just want everything to be properly in place first."
        },
        {
          "zh": "幫你弄完我就去處理我自己的。",
          "en": "Once I finish helping you, I'll get to mine."
        }
      ],
      "workaround": {
        "zh": "今天只准開始一件自己的事，而且不准先做計畫表。",
        "en": "Start exactly one of your own tasks today, and you may not make a plan for it first."
      },
      "compatibility": {
        "pairs_with": "BCRS",
        "clashes_with": "BMRK",
        "note": {
          "zh": "和會直接動手的 BCRS 搭配，你的計畫終於有人執行；遇到同樣要掌控全局的 BMRK，兩個控場狂會為了「該照誰的計畫」吵到天亮，只是他至少還會在死線前動工。",
          "en": "Pairs with BCRS, who actually executes your plans; clashes with BMRK, where two control freaks argue all night over whose plan wins — except they at least start before the deadline."
        }
      },
      "examiner_comment": {
        "zh": "你不是還沒開始，你只是把開始排進了還沒到的明天。",
        "en": "You haven't not-started. You've just scheduled starting for a tomorrow that never lands."
      }
    },
    "TMAS": {
      "name": {
        "zh": "待機型囤積規劃師",
        "en": "The Standby Researcher in Ruins"
      },
      "summary": {
        "zh": "存了一整個資料夾的好點子，桌面卻像剛被風吹過。",
        "en": "Hoards folders of good intentions while the desk looks freshly burgled."
      },
      "symptoms": [
        {
          "zh": "替朋友查到了三十七篇攻略，自己的那件事連分頁都還沒整理。",
          "en": "Found thirty-seven guides for a friend; own project is a pile of unsorted tabs."
        },
        {
          "zh": "答應得很爽快，資料也存得很勤，就是從來沒翻開過。",
          "en": "Agrees eagerly, saves resources diligently, never opens any of them."
        },
        {
          "zh": "口頭禪是「我有我的系統」，那個系統目前散落在四個裝置上。",
          "en": "Says 'I have a system'; the system is currently spread across four devices."
        },
        {
          "zh": "下載了規劃 app，用來規劃要不要用規劃 app。",
          "en": "Downloaded a planning app to plan whether to use the planning app."
        }
      ],
      "hidden_strength": {
        "zh": "資訊量驚人，真要找冷門資料時，你那團混亂裡通常都翻得出來。",
        "en": "An impressive store of information; if anyone needs an obscure fact, it's somewhere in the mess."
      },
      "main_risk": {
        "zh": "研究永遠在進行，行動永遠在排隊，最後連自己存了什麼都忘了。",
        "en": "Research never ends, action never queues, and you forget what you even saved."
      },
      "common_excuses": [
        {
          "zh": "我資料都查好了，差不多可以開始了。",
          "en": "I've done all the research, I'm basically ready to start."
        },
        {
          "zh": "我東西其實都在，只是還沒整理。",
          "en": "Everything's actually here, I just haven't sorted it yet."
        },
        {
          "zh": "等我把這些分頁看完。",
          "en": "Once I get through these tabs."
        }
      ],
      "workaround": {
        "zh": "關掉所有分頁，從記憶裡能想起來的那一件事開始做。",
        "en": "Close every tab and start the one task you can still remember without looking."
      },
      "compatibility": {
        "pairs_with": "BMAK",
        "clashes_with": "TCAS",
        "note": {
          "zh": "BMAK 會在死線前把你查到的東西硬拖成行動，逼你真的交件；碰上同樣只查不做的 TCAS，兩人會在一片資料堆與分頁裡，雙雙漂走。",
          "en": "BMAK drags your research into action at the deadline and forces you to actually ship; with TCAS, another research-not-action type, the two of you drift off amid the data pile and the open tabs."
        }
      },
      "examiner_comment": {
        "zh": "你不是沒準備，你是準備了太多份，然後一份都沒用上。",
        "en": "You're not unprepared. You prepared several copies and used none of them."
      }
    },
    "TMRK": {
      "name": {
        "zh": "待機型隨興控場",
        "en": "The Standby Improv Director"
      },
      "summary": {
        "zh": "憑感覺答應一切，再用控制欲硬撐沒做的後果。",
        "en": "Agrees to everything on a whim, then white-knuckles the fallout of never starting."
      },
      "symptoms": [
        {
          "zh": "當場就拍板答應，回家才開始焦慮要怎麼收場。",
          "en": "Commits on the spot, then goes home and panics about how to deliver."
        },
        {
          "zh": "做決定靠直覺，但決定之後一定要照自己的方式來。",
          "en": "Decides on instinct, then insists it be done exactly its own way."
        },
        {
          "zh": "事情一直拖，行程表卻排得整整齊齊（裡面全是還沒開始的事）。",
          "en": "Keeps postponing, yet the calendar is immaculate (full of things not yet begun)."
        },
        {
          "zh": "計畫被臨時改動時會崩潰，儘管那計畫本來也還沒動工。",
          "en": "Melts down when a plan changes, even though the plan hadn't started either."
        }
      ],
      "hidden_strength": {
        "zh": "敢拍板、又肯扛責任，逼到牆角時反而能臨場把場子撐起來。",
        "en": "Decisive and willing to own it; cornered, it can actually hold the room together on the fly."
      },
      "main_risk": {
        "zh": "答應的速度遠超過動工的速度，最後只能在死線前用控制慾硬補。",
        "en": "Says yes far faster than it starts, then over-controls at the deadline to paper over the gap."
      },
      "common_excuses": [
        {
          "zh": "放心交給我，我心裡有底。",
          "en": "Leave it to me, I've got a feel for it."
        },
        {
          "zh": "我明天會排好時間好好弄。",
          "en": "I'll block out time tomorrow and do it properly."
        },
        {
          "zh": "細節我自己來就好，你別動。",
          "en": "I'll handle the details myself, don't touch anything."
        }
      ],
      "workaround": {
        "zh": "答應前先問自己「今天就能動工嗎」，不能就先別答應。",
        "en": "Before saying yes, ask 'can I start this today?' If not, don't agree yet."
      },
      "compatibility": {
        "pairs_with": "BCAK",
        "clashes_with": "BMAS",
        "note": {
          "zh": "BCAK 的沉穩研究能補上你憑感覺答應的漏洞；遇到 BMAS，你一張嘴承諾、他一地混亂，承諾一大堆、系統一團亂，沒人收得了尾。",
          "en": "BCAK's steady research patches the gaps in your gut-feel promises; with BMAS, your verbal promises meet their floor of chaos — big commitments, messy system, and nobody lands it."
        }
      },
      "examiner_comment": {
        "zh": "你答應得很有自信，那份自信來自還沒開始。",
        "en": "You agreed with great confidence. The confidence comes from not having started."
      }
    },
    "TMRS": {
      "name": {
        "zh": "待機型隨波好人",
        "en": "The Standby Drifter"
      },
      "summary": {
        "zh": "對誰都說好，對什麼都隨緣，然後一起飄向牆角。",
        "en": "Says yes to everyone, shrugs at everything, and drifts gently into the wall."
      },
      "symptoms": [
        {
          "zh": "來者不拒，計畫全憑當下感覺，事後通常人間蒸發。",
          "en": "Turns no one down, plans by vibe, and tends to vanish afterward."
        },
        {
          "zh": "「我們到時候再看」是唯一一個從不更新的計畫。",
          "en": "'We'll figure it out later' is the only plan that never gets updated."
        },
        {
          "zh": "東西想得到就好說，問題是永遠不知道在哪。",
          "en": "Stuff exists somewhere; the issue is no one, including you, knows where."
        },
        {
          "zh": "明天才開始，地點待定，方式隨緣，細節從缺。",
          "en": "Starts tomorrow, location TBD, method whatever, details omitted."
        }
      ],
      "hidden_strength": {
        "zh": "極度好相處，計畫整個崩掉時也不會慌，反正本來就沒在控制。",
        "en": "Wonderfully easygoing; when plans collapse it stays calm, having never been in control anyway."
      },
      "main_risk": {
        "zh": "答應一堆、開始零件、記住的更少，最後沒人知道誰負責什麼。",
        "en": "Agrees to plenty, starts nothing, remembers less, and no one knows who owns what."
      },
      "common_excuses": [
        {
          "zh": "好啊好啊，到時候再說。",
          "en": "Sure, sure, we'll sort it out when it comes."
        },
        {
          "zh": "誰負責這個？喔，先不管了。",
          "en": "Whose job was this? Eh, not worrying about it for now."
        },
        {
          "zh": "我明天有空就弄。",
          "en": "I'll do it tomorrow if I'm free."
        }
      ],
      "workaround": {
        "zh": "今天只答應一件事，並當場寫在一個你絕對找得到的地方。",
        "en": "Say yes to one thing today, and write it down somewhere you will definitely find it."
      },
      "compatibility": {
        "pairs_with": "TCAK",
        "clashes_with": "BCRK",
        "note": {
          "zh": "TCAK 會幫你把隨緣變成真的計畫，慢慢替你收拾；碰上 BCRK，他堅持「照我的規矩來」，你卻轉頭就忘，他的控場神經會被你一個聳肩踩爆。",
          "en": "TCAK turns your shrug into an actual plan and tidies up after you; with BCRK, who insists everything go 'my way,' your forget-by-tomorrow shrug stomps straight on their control nerve."
        }
      },
      "examiner_comment": {
        "zh": "你不是沒計畫，你的計畫就是相信明天會自己想辦法。",
        "en": "You're not planless. Your plan is to trust that tomorrow will sort itself out."
      }
    },
    "TCAK": {
      "name": {
        "zh": "待機型控場研究員",
        "en": "The Standby Control-Room Researcher"
      },
      "summary": {
        "zh": "你已經把所有事規劃到完美，唯獨還沒開始，而且不打算被打擾。",
        "en": "You have planned everything to perfection, started none of it, and would prefer not to be disturbed."
      },
      "symptoms": [
        {
          "zh": "資料夾命名整齊，裡面是一個空專案。",
          "en": "Folders are neatly named. The project inside is empty."
        },
        {
          "zh": "邀約還沒講完，你已經在心裡婉拒了三次。",
          "en": "The invitation isn't finished; you've already declined it three times in your head."
        },
        {
          "zh": "你在等一個準備得夠充分、又剛好沒人打擾的明天。",
          "en": "You're waiting for a tomorrow that is both fully prepared and conveniently undisturbed."
        },
        {
          "zh": "計畫一改，你寧願整件事重來，也不要將就。",
          "en": "When a plan changes, you'd rather restart the whole thing than tolerate the mess."
        }
      ],
      "hidden_strength": {
        "zh": "真的開始時，你的版本通常比別人的成品更完整——如果那天會來的話。",
        "en": "When you do begin, your version is usually more complete than other people's finished work — if that day arrives."
      },
      "main_risk": {
        "zh": "你會把整個人生用在準備一個永遠不發車的計畫上。",
        "en": "You will spend an entire life preparing a plan that never leaves the station."
      },
      "common_excuses": [
        {
          "zh": "我再研究一下就開始。",
          "en": "I'll start as soon as I finish researching."
        },
        {
          "zh": "現在條件還沒到位。",
          "en": "The conditions aren't quite right yet."
        },
        {
          "zh": "這週太亂了，下週環境穩定一點再說。",
          "en": "This week's too chaotic; I'll do it when things settle down."
        }
      ],
      "workaround": {
        "zh": "把準備時間設上鬧鐘。鈴響就交出現有版本，不准再開分頁。",
        "en": "Put a timer on the prep phase. When it rings, ship whatever exists. No new tabs."
      },
      "compatibility": {
        "pairs_with": "BMRS",
        "clashes_with": "BCAS",
        "note": {
          "zh": "BMRS 會直接把你拖去現場，逼你跳過準備；BCAS 跟你一樣卡在研究階段、誰也不肯先交件，只是他的桌面比較亂，兩個人會一起卡到天荒地老。",
          "en": "BMRS drags you to the scene and skips your prep; BCAS is stuck in the same research phase and won't ship first either — just with a messier desktop. The two of you stall together forever."
        }
      },
      "examiner_comment": {
        "zh": "計畫很完美，可惜是化石。",
        "en": "Flawless plan. Pity it's a fossil."
      }
    },
    "TCAS": {
      "name": {
        "zh": "待機型漂流分析師",
        "en": "The Standby Drifting Analyst"
      },
      "summary": {
        "zh": "你開了四十七個分頁準備明天開始，然後它們全沉進了桌面深處。",
        "en": "You opened 47 tabs to start tomorrow, then let them sink into the desktop abyss."
      },
      "symptoms": [
        {
          "zh": "你研究得很徹底，但找不到當初存的那份檔案。",
          "en": "Your research is thorough; the file you saved it in is gone forever."
        },
        {
          "zh": "邀約你能秒拒，待辦清單卻怎麼也不會看。",
          "en": "You decline invitations instantly but never open the to-do list."
        },
        {
          "zh": "你說「我有自己的系統」，那個系統是十二個分頁加一張便利貼。",
          "en": "You say 'I have a system.' The system is twelve tabs and one sticky note."
        },
        {
          "zh": "一件事從「在研究」漂到「太晚了，算了」，中間沒有開始過。",
          "en": "A task drifts from 'researching' to 'too late now,' never passing through 'started.'"
        }
      ],
      "hidden_strength": {
        "zh": "你在資訊堆裡很自在，混亂中也能撈出別人沒注意到的關鍵。",
        "en": "You're at ease in the information pile and can fish out the one detail everyone else missed."
      },
      "main_risk": {
        "zh": "所有研究都到位，沒有一項落地，最後連檔案都找不到。",
        "en": "All the research is done, none of it lands, and eventually even the files are lost."
      },
      "common_excuses": [
        {
          "zh": "我先比較一下，等一下整理。",
          "en": "Let me just compare these, I'll organize it later."
        },
        {
          "zh": "東西都在，我知道大概在哪。",
          "en": "It's all here somewhere, I know roughly where."
        },
        {
          "zh": "今天先看資料，明天正式弄。",
          "en": "Today's for reading up; I'll do it properly tomorrow."
        }
      ],
      "workaround": {
        "zh": "選項砍到三個，存進一個地方，今天就挑一個。研究不算進度。",
        "en": "Cut the options to three, save them in one place, pick one today. Research is not progress."
      },
      "compatibility": {
        "pairs_with": "BMRK",
        "clashes_with": "TMAS",
        "note": {
          "zh": "BMRK 會幫你做決定也幫你收尾；TMAS 跟你一樣存了一堆、看了零頁，兩個資料囤積戶湊在一起，只會把分頁加倍、進度歸零。",
          "en": "BMRK makes the call and cleans up after you; TMAS, like you, hoards everything and reads none of it — two data hoarders together just double the tabs and zero the progress."
        }
      },
      "examiner_comment": {
        "zh": "你研究得很徹底，徹底到連那份研究都找不回來了。",
        "en": "Your research was thorough. So thorough that even the research is now lost."
      }
    },
    "TCRK": {
      "name": {
        "zh": "待機型隨緣控場員",
        "en": "The Standby Vibes-Based Controller"
      },
      "summary": {
        "zh": "你要掌控一切，又懶得真的決定，於是把所有事都交給「之後再看狀況」。",
        "en": "You need to control everything but can't be bothered to actually decide, so it all goes to 'we'll see how it feels later.'"
      },
      "symptoms": [
        {
          "zh": "你列好了計畫表，卻用擲硬幣的心情去執行。",
          "en": "You drew up the schedule, then run it on coin-flip energy."
        },
        {
          "zh": "你先拒絕聚會，理由是「之後再看」，然後永遠沒有之後。",
          "en": "You decline the gathering with a 'maybe later' that never arrives."
        },
        {
          "zh": "計畫被別人改動你會抓狂，自己改三次卻很自然。",
          "en": "You panic when someone changes the plan, yet change it three times yourself with a clear conscience."
        },
        {
          "zh": "事情總是「明天再憑感覺處理」，但要照你的方式。",
          "en": "Everything is 'I'll wing it tomorrow' — but it has to be done your way."
        }
      ],
      "hidden_strength": {
        "zh": "你能在混亂中保持一種奇怪的鎮定，因為你早就放棄精算了。",
        "en": "You stay oddly calm in chaos, because you gave up on calculating outcomes long ago."
      },
      "main_risk": {
        "zh": "你想要控制感，卻不肯付出決定的代價，最後什麼都沒被掌控。",
        "en": "You want the feeling of control without paying for a decision, so nothing actually ends up controlled."
      },
      "common_excuses": [
        {
          "zh": "到時候再說，但要照我的方式。",
          "en": "We'll sort it out later — but my way."
        },
        {
          "zh": "我還沒決定，先不要動我的東西。",
          "en": "I haven't decided yet, so don't touch anything."
        },
        {
          "zh": "感覺對了我自然會開始。",
          "en": "When it feels right, I'll naturally start."
        }
      ],
      "workaround": {
        "zh": "與其等感覺，先定一條死規則：明天九點動工，內容當場再憑感覺。",
        "en": "Stop waiting for the vibe. Set one hard rule — start at 9 tomorrow — and let the vibe decide only the details."
      },
      "compatibility": {
        "pairs_with": "BCAK",
        "clashes_with": "BCRS",
        "note": {
          "zh": "BCAK 會替你把感覺翻成具體決定；BCRS 一路漂流、能拖就拖，那種徹底放空會直接踩爆你的控場神經。",
          "en": "BCAK turns your vibes into concrete decisions; BCRS drifts the whole way and postpones whatever it can, and that total blankness stomps straight on your control nerve."
        }
      },
      "examiner_comment": {
        "zh": "你想掌控一切，包括還沒決定的事。",
        "en": "You want to control everything, including the decisions you haven't made."
      }
    },
    "TCRS": {
      "name": {
        "zh": "待機型隨緣漂流體",
        "en": "The Standby Free-Floating Drifter"
      },
      "summary": {
        "zh": "你計畫明天開始、能拒就拒、憑感覺決定、放任一切自然發展——什麼都不抓，特別省力。",
        "en": "Start tomorrow, decline by default, decide by vibe, let everything drift — gripping nothing is remarkably efficient."
      },
      "symptoms": [
        {
          "zh": "待辦清單存在於一種「總會想起來」的信仰裡。",
          "en": "Your to-do list exists as a faith that it'll come back to you somehow."
        },
        {
          "zh": "邀約你先拒，事情你緩著，決定你交給當下的心情。",
          "en": "Invitations declined, tasks postponed, decisions handed to whatever mood shows up."
        },
        {
          "zh": "桌面、行程、人生都處於同一種溫和的失序中。",
          "en": "Your desk, your calendar, and your life share the same gentle disorder."
        },
        {
          "zh": "你不是不在乎，只是覺得它八成會自己解決。",
          "en": "It's not that you don't care — you just figure it'll probably sort itself out."
        }
      ],
      "hidden_strength": {
        "zh": "你幾乎不焦慮，因為你從不抓緊任何東西，風吹過你連表情都不變。",
        "en": "You're nearly anxiety-proof, because you hold on to nothing; the wind passes and your face doesn't move."
      },
      "main_risk": {
        "zh": "東西不會自己解決，它們只會堆著，等你某天發現再也躲不掉。",
        "en": "Things don't sort themselves out. They pile up and wait for the day you can no longer drift past them."
      },
      "common_excuses": [
        {
          "zh": "順其自然就好。",
          "en": "Let's just go with the flow."
        },
        {
          "zh": "之後再說啦，急什麼。",
          "en": "We'll deal with it later, no rush."
        },
        {
          "zh": "它八成會自己解決，向來如此。",
          "en": "It'll probably sort itself out — it usually does."
        }
      ],
      "workaround": {
        "zh": "挑一件最小的事，今天做完。不必有系統，只要一件真的落地。",
        "en": "Pick the single smallest thing and finish it today. No system needed — just one thing that actually lands."
      },
      "compatibility": {
        "pairs_with": "BMAK",
        "clashes_with": "BCAK",
        "note": {
          "zh": "BMAK 會把你輕輕推上岸並收好；BCAK 把每條路都查過、計畫排到極致，他的緊繃會跟你的徹底放空互看不順眼。",
          "en": "BMAK nudges you ashore and tidies up; BCAK has mapped every route and planned to the last detail, and that tightness and your total blankness will never see eye to eye."
        }
      },
      "examiner_comment": {
        "zh": "順其自然，然後自然就把你淹了。",
        "en": "You went with the flow. The flow went over your head."
      }
    }
  }
};
if (typeof window !== 'undefined') window.CLINIC_DATA = CLINIC_DATA;
if (typeof module !== 'undefined') module.exports = CLINIC_DATA;
