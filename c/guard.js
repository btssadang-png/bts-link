/* 미성년자 입실 동의 (v13) — 계약서 화면 미성년 항목 + 보호자 동의서 화면(?g=) / KR 기본, EN·JP·CH는 AI 번역 참고본 */
(function () {
  'use strict';

  var DOC_KR = [
    '1. 미성년자(만 19세 미만)는 보호자의 동의가 있어야만 입실할 수 있습니다.',
    '2. 미성년자 입실 동의서를 허위로 작성하거나 위조한 경우 관련 법률에 따라 민사·형사상 책임이 따릅니다. 이 동의서의 보호자 항목은 입실 예정인 미성년자의 보호자가 직접 작성하고 서명해야 합니다.',
    '3. 보호자는 민법상 법정대리인(친권자 또는 후견인)이어야 합니다.',
    '4. 입실 전에 본 동의서를 전자 방식으로 작성·제출하고, 보호자의 신분증 사본과 가족관계증명서를 첨부해 주십시오. (주민등록번호 뒷자리는 가리고 첨부해 주십시오.) 외국인의 경우 국적국 행정기관이 발급한, 가족관계를 증명하는 서류(출생증명서 등)를 첨부해 주십시오.',
    '5. 입실 시 다음 서류를 프론트데스크에 제출해 주십시오. 서류가 미비한 경우 입실할 수 없습니다.',
    '   ✓ 미성년자 입실 동의서 출력본 1부 (보호자 서명)',
    '   ✓ 보호자 신분증 사본 1부 (주민등록번호 뒷자리를 가린 것)',
    '   ✓ 보호자와 미성년자의 관계를 알 수 있는 가족관계증명서 1부 (주민등록번호 뒷자리를 가린 것)',
    '6. 이 동의서를 제출하더라도 미성년자는 이성과 함께 지낼 수 없습니다. 이러한 행위가 확인되면 강제퇴실 조치되므로 주의하시기 바랍니다.',
    '7. 미성년자의 음주·흡연은 법률상 금지되어 있습니다. 이러한 행위가 확인되면 강제퇴실 조치되므로 주의하시기 바랍니다.',
    '8. 6·7조 위반으로 강제퇴실 조치되는 경우에도 환불은 불가합니다.',
    '9. 입실 후 발생한 모든 문제는 보호자의 책임이며, 당사는 어떠한 손실이나 손해에 대해서도 일절 책임을 지지 않습니다.',
    '10. 입실 전에 보호자와 이 동의서의 내용을 전화로 한 번 더 확인합니다. 전화 확인 후 입실할 수 있습니다.'
  ];

  var G = {
    KR: {
      docTitle: '미성년자 입실 동의서',
      minorNotice: '만 19세 미만은 보호자(법정대리인)의 동의가 필요합니다. 계약서 제출 후 관리자가 보호자에게 동의서 작성 링크를 보내드립니다.',
      gender: '성별 *', male: '남', female: '여', gName: '보호자 성명 *', gPhone: '보호자 연락처 *',
      minorHead: '미성년자 입실 동의 (만 19세 미만)', viewDoc: '미성년자 입실 동의서 보기', hideDoc: '동의서 닫기',
      minorConsents: {
        minorAgree: '본인은 보호자(법정대리인)의 동의 하에 입실하고자 하며, 미성년자 입실 동의서의 기재사항을 준수하겠습니다.',
        minorPrivacy: '미성년자 입실 동의서의 개인정보 수집·이용에 동의합니다. (보유기간: 퇴실일로부터 3년, 동의를 거부할 수 있으나 거부 시 입실 불가)'
      },
      sigMinor: '이 서명은 입실계약서와 미성년자 입실 동의서에 함께 사용됩니다.',
      doneMinor: '보호자 동의가 완료되어야 입실할 수 있습니다. 관리자가 보호자에게 동의서 작성 링크를 보내드릴 예정입니다.',
      em: { gender: '성별을 선택해 주세요.', guardian: '보호자 성명과 연락처를 입력해 주세요.' },
      intro: '{name} 님의 입실을 위해 보호자(법정대리인)의 동의가 필요합니다. 아래 내용을 확인하신 뒤 작성·서명해 주십시오. (소요 시간 약 5분)',
      s1: '1. 동의서 내용 확인', s2: '2. 보호자 정보', s3: '3. 서류 첨부', s4: '4. 확인 및 동의', s5: '5. 서명',
      place: '입실장소', period: '입실기간', minor: '미성년자', mName: '성명', mBirth: '생년월일', mPhone: '연락처', mGender: '성별',
      name: '보호자 성명 *', birth: '생년월일 *', rel: '미성년자와의 관계 *', rels: { '부': '부', '모': '모', '후견인': '후견인', '기타': '기타' }, relEtc: '관계 직접 입력',
      address: '주소 *', addressPh: '보호자 주소', phone: '연락처 *',
      idL: '보호자 신분증 *', idN: '주민등록증·운전면허증·여권·외국인등록증 중 1개 — 주민등록번호 뒷자리를 가리고 촬영해 주세요.', idB: '신분증 촬영 / 사진 선택',
      famL: '가족관계증명서 *', famN: '보호자와 미성년자의 관계가 나타난 서류 (사진 또는 PDF, 주민등록번호 뒷자리 가림). 외국인은 국적국 행정기관이 발급한 가족관계 증명 서류(출생증명서 등)를 첨부해 주세요.', famB: '사진 촬영 / 파일 선택 (PDF 가능)', famPdf: 'PDF 첨부됨: {n}',
      consents: {
        gAgree: '미성년자 입실 동의서의 모든 기재사항을 숙지하였으며, 미성년자의 입실에 동의하고 이를 허용합니다.',
        gTrue: '이 동의서에 기재한 모든 내용이 사실이며 허위 기재사항이 없음을 확인합니다.',
        gPrivacy: '보호자 개인정보 수집·이용에 동의합니다. (보유기간: 퇴실일로부터 3년, 동의를 거부할 수 있으나 거부 시 입실 불가)'
      },
      chkAll: '아래 항목에 모두 동의합니다', required: '(필수)', sigNote: '아래 칸에 정자로 서명해 주세요.', sigClear: '서명 지우기',
      submit: '동의서 제출', submitNote: '제출 후에는 수정할 수 없습니다.', confirm: '입력한 내용으로 동의서를 제출할까요?\n제출 후에는 수정할 수 없습니다.',
      submitting: '제출 중입니다… (약 15초) 창을 닫지 마세요.', loading: '동의서를 불러오는 중입니다…',
      done: '제출이 완료되었습니다', doneNote: '입실 전에 관리자가 보호자님께 전화로 내용을 확인드릴 예정입니다.', pdf: '제출한 동의서(PDF) 저장', tbd: '미정 (입실 후 협의)',
      e: { name: '보호자 성명을 입력해 주세요.', birth: '생년월일을 입력해 주세요.', adult: '보호자는 성인(법정대리인)이어야 합니다.', rel: '미성년자와의 관계를 선택해 주세요.', address: '주소를 입력해 주세요.', phone: '연락처를 정확히 입력해 주세요.', id: '보호자 신분증 사진을 첨부해 주세요.', fam: '가족관계증명서를 첨부해 주세요.', famSize: '파일이 너무 큽니다. (6MB 이하)', consent: '확인 및 동의 항목에 모두 체크해 주세요.', sign: '서명란에 서명해 주세요.' },
      doc: DOC_KR,
      privTitle: '개인정보 수집·이용 동의서',
      privIntro: '미성년자 입실 동의서에 기재된 개인정보는 미성년자 입실을 위한 보호자 동의 확인 및 가족관계 증명 확인 목적으로만 이용·관리됩니다.',
      privHead: ['대상', '수집항목', '수집·이용 목적', '보유·이용 기간'],
      privRows: [
        ['미성년자', '성명, 생년월일, 성별, 주소, 연락처, 가족관계증명서 기재사항', '미성년자 입실에 따른 보호자(법정대리인) 동의서 작성 및 가족관계 증명 확인', '퇴실일로부터 3년'],
        ['보호자', '성명, 생년월일, 주소, 연락처, 미성년자와의 관계, 가족관계증명서 기재사항, 신분증 기재사항', '미성년자 입실에 따른 보호자(법정대리인) 동의서 작성 및 가족관계 증명 확인', '퇴실일로부터 3년']
      ],
      privRefuse: '위 개인정보 수집·이용에 대한 동의를 거부할 권리가 있습니다. 다만 동의하지 않으면 객실 및 시설을 이용할 수 없습니다.'
    },
    EN: {
      docTitle: 'Consent Form for a Minor\'s Stay',
      minorNotice: 'Residents under 19 need the consent of a parent or legal guardian. After you submit the agreement, the manager will send the guardian a link to complete the consent form.',
      gender: 'Sex *', male: 'Male', female: 'Female', gName: 'Guardian\'s full name *', gPhone: 'Guardian\'s phone number *',
      minorHead: 'Consent for a minor (under 19)', viewDoc: 'View the consent form for a minor', hideDoc: 'Close the form',
      minorConsents: {
        minorAgree: 'I wish to stay with the consent of my parent/legal guardian and will comply with everything in the consent form for a minor\'s stay.',
        minorPrivacy: 'I consent to the collection and use of personal information in the consent form for a minor. (Retention: 3 years from move-out. You may refuse, but you cannot stay if you refuse.)'
      },
      sigMinor: 'This signature is used for both the accommodation agreement and the consent form for a minor.',
      doneMinor: 'You can move in only after your guardian\'s consent is completed. The manager will send your guardian a link to the consent form.',
      em: { gender: 'Please select your sex.', guardian: 'Please enter your guardian\'s name and phone number.' },
      intro: 'Consent from a parent/legal guardian is required for {name} to stay. Please review the content below, then fill in and sign. (About 5 minutes)',
      s1: '1. Review the consent form', s2: '2. Guardian information', s3: '3. Documents', s4: '4. Confirmation and consent', s5: '5. Signature',
      place: 'Place', period: 'Stay period', minor: 'Minor', mName: 'Name', mBirth: 'Date of birth', mPhone: 'Phone', mGender: 'Sex',
      name: 'Guardian\'s full name *', birth: 'Date of birth *', rel: 'Relationship to the minor *', rels: { '부': 'Father', '모': 'Mother', '후견인': 'Legal guardian', '기타': 'Other' }, relEtc: 'Please specify',
      address: 'Address *', addressPh: 'Guardian\'s address', phone: 'Phone number *',
      idL: 'Guardian\'s ID *', idN: 'Korean ID card, driver\'s license, passport or residence card — cover the last 7 digits of the resident registration number.', idB: 'Take a photo / choose a photo',
      famL: 'Family relationship certificate *', famN: 'A document showing the relationship between the guardian and the minor (photo or PDF; cover the last 7 digits of resident registration numbers). Foreigners: a document issued by a government authority of your country proving the family relationship (e.g. birth certificate).', famB: 'Take a photo / choose a file (PDF OK)', famPdf: 'PDF attached: {n}',
      consents: {
        gAgree: 'I have read everything in the consent form for a minor\'s stay, and I consent to and permit the minor\'s stay.',
        gTrue: 'I confirm that everything I have entered in this form is true and that there is no false information.',
        gPrivacy: 'I consent to the collection and use of the guardian\'s personal information. (Retention: 3 years from move-out. You may refuse, but the minor cannot stay if you refuse.)'
      },
      chkAll: 'I agree to all of the items below', required: '(required)', sigNote: 'Please sign clearly in the box below.', sigClear: 'Clear signature',
      submit: 'Submit consent form', submitNote: 'You cannot edit after submitting.', confirm: 'Submit the consent form with the information entered?\nYou cannot edit after submitting.',
      submitting: 'Submitting… (about 15 seconds) Please do not close this window.', loading: 'Loading the consent form…',
      done: 'Submission complete', doneNote: 'Before move-in, the manager will call you to confirm the content.', pdf: 'Save the submitted form (PDF)', tbd: 'TBD (to be agreed after move-in)',
      e: { name: 'Please enter the guardian\'s name.', birth: 'Please enter the date of birth.', adult: 'The guardian must be an adult (legal representative).', rel: 'Please select the relationship to the minor.', address: 'Please enter the address.', phone: 'Please enter a valid phone number.', id: 'Please attach a photo of the guardian\'s ID.', fam: 'Please attach the family relationship certificate.', famSize: 'The file is too large (max 6MB).', consent: 'Please check all confirmation and consent items.', sign: 'Please sign in the signature box.' },
      doc: [
        '1. A minor (under 19) may stay only with the consent of a parent/legal guardian.',
        '2. Falsifying or forging this consent form results in civil and criminal liability under applicable law. The guardian section must be completed and signed by the guardian of the minor in person.',
        '3. The guardian must be the legal representative under the Korean Civil Act (person with parental authority or guardian).',
        '4. Before moving in, complete and submit this form electronically, attaching a copy of the guardian\'s ID and a family relationship certificate (cover the last 7 digits of resident registration numbers). Foreigners: attach a document issued by a government authority of your country proving the family relationship (e.g. birth certificate).',
        '5. At move-in, submit the following documents at the front desk. You cannot move in if any document is missing.',
        '   ✓ 1 printed copy of this consent form (signed by the guardian)',
        '   ✓ 1 copy of the guardian\'s ID (resident registration number partly covered)',
        '   ✓ 1 family relationship certificate showing the relationship (resident registration number partly covered)',
        '6. Even with this consent, the minor may not stay together with a person of the opposite sex. If confirmed, the minor will be required to move out (forced move-out).',
        '7. Drinking and smoking by minors are prohibited by law. If confirmed, the minor will be required to move out (forced move-out).',
        '8. Even in the case of forced move-out for violating items 6 or 7, fees are non-refundable.',
        '9. The guardian is responsible for all problems arising after move-in, and the company is not liable for any loss or damage whatsoever.',
        '10. Before move-in, we will confirm the content of this form with the guardian by phone once more. The minor may move in after the phone confirmation.'
      ],
      privTitle: 'Consent to Collection and Use of Personal Information',
      privIntro: 'Personal information in the consent form for a minor is used and managed only to confirm the guardian\'s consent and the family relationship for the minor\'s stay.',
      privHead: ['Subject', 'Items collected', 'Purpose', 'Retention'],
      privRows: [
        ['Minor', 'Name, date of birth, sex, address, phone, information on the family relationship certificate', 'Preparing the guardian\'s consent form and confirming the family relationship for the minor\'s stay', '3 years from move-out'],
        ['Guardian', 'Name, date of birth, address, phone, relationship to the minor, information on the family relationship certificate and ID', 'Preparing the guardian\'s consent form and confirming the family relationship for the minor\'s stay', '3 years from move-out']
      ],
      privRefuse: 'You have the right to refuse consent to the collection and use of the above personal information. However, if you do not consent, the room and facilities cannot be used.'
    },
    JP: {
      docTitle: '未成年者入居同意書',
      minorNotice: '満19歳未満の方は保護者(法定代理人)の同意が必要です。契約書の提出後、管理者が保護者に同意書作成リンクをお送りします。',
      gender: '性別 *', male: '男', female: '女', gName: '保護者氏名 *', gPhone: '保護者連絡先 *',
      minorHead: '未成年者入居同意(満19歳未満)', viewDoc: '未成年者入居同意書を見る', hideDoc: '同意書を閉じる',
      minorConsents: {
        minorAgree: '本人は保護者(法定代理人)の同意のもとで入居を希望し、未成年者入居同意書の記載事項を遵守します。',
        minorPrivacy: '未成年者入居同意書の個人情報の収集・利用に同意します。(保有期間:退去日から3年。同意を拒否できますが、拒否した場合は入居できません)'
      },
      sigMinor: 'この署名は入居契約書と未成年者入居同意書の両方に使用されます。',
      doneMinor: '保護者の同意が完了してから入居できます。管理者が保護者に同意書作成リンクをお送りします。',
      em: { gender: '性別を選択してください。', guardian: '保護者の氏名と連絡先を入力してください。' },
      intro: '{name} 様の入居には保護者(法定代理人)の同意が必要です。以下の内容をご確認のうえ、作成・署名してください。(所要時間 約5分)',
      s1: '1. 同意書の内容確認', s2: '2. 保護者情報', s3: '3. 書類の添付', s4: '4. 確認および同意', s5: '5. 署名',
      place: '入居場所', period: '入居期間', minor: '未成年者', mName: '氏名', mBirth: '生年月日', mPhone: '連絡先', mGender: '性別',
      name: '保護者氏名 *', birth: '生年月日 *', rel: '未成年者との関係 *', rels: { '부': '父', '모': '母', '후견인': '後見人', '기타': 'その他' }, relEtc: '関係を入力',
      address: '住所 *', addressPh: '保護者の住所', phone: '連絡先 *',
      idL: '保護者の身分証 *', idN: '住民登録証・運転免許証・パスポート・外国人登録証のいずれか — 住民登録番号の後ろ7桁を隠して撮影してください。', idB: '身分証を撮影 / 写真を選択',
      famL: '家族関係証明書 *', famN: '保護者と未成年者の関係がわかる書類(写真またはPDF、住民登録番号の後ろ7桁を隠す)。外国人の方は、国籍国の行政機関が発行した家族関係を証明する書類(出生証明書など)を添付してください。', famB: '写真を撮影 / ファイルを選択(PDF可)', famPdf: 'PDF添付済み: {n}',
      consents: {
        gAgree: '未成年者入居同意書のすべての記載事項を理解し、未成年者の入居に同意し、これを許可します。',
        gTrue: 'この同意書に記載した内容はすべて事実であり、虚偽の記載がないことを確認します。',
        gPrivacy: '保護者の個人情報の収集・利用に同意します。(保有期間:退去日から3年。同意を拒否できますが、拒否した場合は入居できません)'
      },
      chkAll: '以下の項目にすべて同意します', required: '(必須)', sigNote: '下の枠に楷書で署名してください。', sigClear: '署名を消す',
      submit: '同意書を提出', submitNote: '提出後は修正できません。', confirm: '入力した内容で同意書を提出しますか?\n提出後は修正できません。',
      submitting: '提出中です…(約15秒)ウィンドウを閉じないでください。', loading: '同意書を読み込んでいます…',
      done: '提出が完了しました', doneNote: '入居前に管理者から保護者様へ電話で内容を確認いたします。', pdf: '提出した同意書(PDF)を保存', tbd: '未定(入居後に協議)',
      e: { name: '保護者の氏名を入力してください。', birth: '生年月日を入力してください。', adult: '保護者は成人(法定代理人)である必要があります。', rel: '未成年者との関係を選択してください。', address: '住所を入力してください。', phone: '連絡先を正しく入力してください。', id: '保護者の身分証の写真を添付してください。', fam: '家族関係証明書を添付してください。', famSize: 'ファイルが大きすぎます(6MB以下)。', consent: '確認および同意の項目にすべてチェックしてください。', sign: '署名欄に署名してください。' },
      doc: [
        '1. 未成年者(満19歳未満)は保護者の同意がある場合に限り入居できます。',
        '2. 未成年者入居同意書を虚偽で作成または偽造した場合、関連法令に基づき民事・刑事上の責任を負います。保護者欄は、入居予定の未成年者の保護者が自ら作成し署名しなければなりません。',
        '3. 保護者は民法上の法定代理人(親権者または後見人)でなければなりません。',
        '4. 入居前に本同意書を電子方式で作成・提出し、保護者の身分証の写しと家族関係証明書を添付してください(住民登録番号の後ろ7桁は隠してください)。外国人の場合は、国籍国の行政機関が発行した家族関係を証明する書類(出生証明書など)を添付してください。',
        '5. 入居時に次の書類をフロントデスクに提出してください。書類に不備がある場合は入居できません。',
        '   ✓ 未成年者入居同意書の印刷物 1部(保護者署名)',
        '   ✓ 保護者の身分証の写し 1部(住民登録番号の後ろを隠したもの)',
        '   ✓ 保護者と未成年者の関係がわかる家族関係証明書 1部(住民登録番号の後ろを隠したもの)',
        '6. この同意書を提出しても、未成年者は異性と一緒に過ごすことはできません。確認された場合は強制退去となりますのでご注意ください。',
        '7. 未成年者の飲酒・喫煙は法律で禁止されています。確認された場合は強制退去となりますのでご注意ください。',
        '8. 6・7条の違反により強制退去となった場合でも、返金不可です。',
        '9. 入居後に発生したすべての問題は保護者の責任であり、当社はいかなる損失や損害についても一切責任を負いません。',
        '10. 入居前に保護者とこの同意書の内容を電話でもう一度確認します。電話確認後に入居できます。'
      ],
      privTitle: '個人情報収集・利用同意書',
      privIntro: '未成年者入居同意書に記載された個人情報は、未成年者の入居のための保護者の同意確認および家族関係の証明確認の目的に限り利用・管理されます。',
      privHead: ['対象', '収集項目', '収集・利用目的', '保有・利用期間'],
      privRows: [
        ['未成年者', '氏名、生年月日、性別、住所、連絡先、家族関係証明書の記載事項', '未成年者の入居に伴う保護者(法定代理人)同意書の作成および家族関係の証明確認', '退去日から3年'],
        ['保護者', '氏名、生年月日、住所、連絡先、未成年者との関係、家族関係証明書の記載事項、身分証の記載事項', '未成年者の入居に伴う保護者(法定代理人)同意書の作成および家族関係の証明確認', '退去日から3年']
      ],
      privRefuse: '上記の個人情報の収集・利用への同意を拒否する権利があります。ただし、同意しない場合は客室および施設を利用できません。'
    },
    CH: {
      docTitle: '未成年人入住同意书',
      minorNotice: '未满19周岁者须取得监护人(法定代理人)的同意。提交合同后,管理员将向监护人发送同意书填写链接。',
      gender: '性别 *', male: '男', female: '女', gName: '监护人姓名 *', gPhone: '监护人电话 *',
      minorHead: '未成年人入住同意(未满19周岁)', viewDoc: '查看未成年人入住同意书', hideDoc: '关闭同意书',
      minorConsents: {
        minorAgree: '本人希望在监护人(法定代理人)同意下入住,并将遵守未成年人入住同意书的各项内容。',
        minorPrivacy: '同意未成年人入住同意书中个人信息的收集与使用。(保存期限:自退房日起3年。您可以拒绝同意,但拒绝则无法入住)'
      },
      sigMinor: '此签名将同时用于入住合同和未成年人入住同意书。',
      doneMinor: '监护人同意完成后方可入住。管理员将向监护人发送同意书填写链接。',
      em: { gender: '请选择性别。', guardian: '请输入监护人姓名和电话。' },
      intro: '{name} 入住需取得监护人(法定代理人)的同意。请确认以下内容后填写并签名。(约需5分钟)',
      s1: '1. 确认同意书内容', s2: '2. 监护人信息', s3: '3. 附件材料', s4: '4. 确认及同意', s5: '5. 签名',
      place: '入住地点', period: '入住期间', minor: '未成年人', mName: '姓名', mBirth: '出生日期', mPhone: '电话', mGender: '性别',
      name: '监护人姓名 *', birth: '出生日期 *', rel: '与未成年人的关系 *', rels: { '부': '父亲', '모': '母亲', '후견인': '监护人(法定)', '기타': '其他' }, relEtc: '请输入关系',
      address: '地址 *', addressPh: '监护人地址', phone: '电话 *',
      idL: '监护人身份证件 *', idN: '居民身份证、驾驶证、护照或外国人登录证之一 — 请遮住居民登录号码后7位后拍摄。', idB: '拍摄证件 / 选择照片',
      famL: '家庭关系证明书 *', famN: '能显示监护人与未成年人关系的文件(照片或PDF,遮住居民登录号码后7位)。外国人请附上本国行政机关签发的家庭关系证明文件(出生证明等)。', famB: '拍照 / 选择文件(可PDF)', famPdf: '已附PDF: {n}',
      consents: {
        gAgree: '本人已知悉未成年人入住同意书的全部内容,同意并允许该未成年人入住。',
        gTrue: '确认本同意书所填写的全部内容属实,无虚假内容。',
        gPrivacy: '同意监护人个人信息的收集与使用。(保存期限:自退房日起3年。您可以拒绝同意,但拒绝则无法入住)'
      },
      chkAll: '同意以下全部项目', required: '(必选)', sigNote: '请在下框内工整签名。', sigClear: '清除签名',
      submit: '提交同意书', submitNote: '提交后无法修改。', confirm: '是否以所填内容提交同意书?\n提交后无法修改。',
      submitting: '正在提交…(约15秒)请勿关闭窗口。', loading: '正在加载同意书…',
      done: '提交完成', doneNote: '入住前管理员将致电监护人确认内容。', pdf: '保存已提交的同意书(PDF)', tbd: '未定(入住后协商)',
      e: { name: '请输入监护人姓名。', birth: '请输入出生日期。', adult: '监护人须为成年人(法定代理人)。', rel: '请选择与未成年人的关系。', address: '请输入地址。', phone: '请正确输入电话。', id: '请上传监护人身份证件照片。', fam: '请上传家庭关系证明书。', famSize: '文件过大(6MB以下)。', consent: '请勾选全部确认及同意项目。', sign: '请在签名框内签名。' },
      doc: [
        '1. 未成年人(未满19周岁)须取得监护人同意方可入住。',
        '2. 虚假填写或伪造未成年人入住同意书的,将依法承担民事、刑事责任。本同意书的监护人部分须由拟入住未成年人的监护人亲自填写并签名。',
        '3. 监护人须为韩国民法规定的法定代理人(亲权人或监护人)。',
        '4. 入住前请以电子方式填写并提交本同意书,并附上监护人身份证件复印件及家庭关系证明书(请遮住居民登录号码后7位)。外国人请附上本国行政机关签发的家庭关系证明文件(出生证明等)。',
        '5. 入住时请向前台提交以下材料。材料不全者不得入住。',
        '   ✓ 未成年人入住同意书打印件1份(监护人签名)',
        '   ✓ 监护人身份证件复印件1份(遮住居民登录号码后几位)',
        '   ✓ 能证明监护人与未成年人关系的家庭关系证明书1份(遮住居民登录号码后几位)',
        '6. 即使提交本同意书,未成年人也不得与异性同住。一经确认将强制退房,敬请注意。',
        '7. 法律禁止未成年人饮酒、吸烟。一经确认将强制退房,敬请注意。',
        '8. 因违反第6、7条被强制退房的,费用也不予退还。',
        '9. 入住后发生的一切问题由监护人负责,本公司对任何损失或损害概不负责。',
        '10. 入住前将与监护人电话再次确认本同意书内容。电话确认后方可入住。'
      ],
      privTitle: '个人信息收集及使用同意书',
      privIntro: '未成年人入住同意书中填写的个人信息,仅用于确认监护人对未成年人入住的同意及家庭关系证明。',
      privHead: ['对象', '收集项目', '收集·使用目的', '保存·使用期限'],
      privRows: [
        ['未成年人', '姓名、出生日期、性别、地址、电话、家庭关系证明书记载事项', '为未成年人入住填写监护人(法定代理人)同意书及确认家庭关系', '自退房日起3年'],
        ['监护人', '姓名、出生日期、地址、电话、与未成年人的关系、家庭关系证明书记载事项、身份证件记载事项', '为未成年人入住填写监护人(法定代理人)同意书及确认家庭关系', '自退房日起3年']
      ],
      privRefuse: '您有权拒绝同意上述个人信息的收集与使用。但如不同意,将无法使用客房及设施。'
    }
  };

  var CSS = '.minorbox{background:#fff6f5;border:1px solid #f3c7c3;border-radius:10px;padding:10px 12px;margin-top:12px}'
    + '.minorbox p{margin:0 0 4px;color:#7a271a}.gtitle{color:#b42318!important}'
    + '.mhead{margin:14px 0 4px;font-weight:700;color:#b42318;font-size:14px}'
    + '.gsum{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gsum div{background:#f7f9fc;border-radius:8px;padding:8px 10px}.gsum .wide{grid-column:span 2}.gsum span{display:block;font-size:12px;color:#6b7280}'
    + '.warnsig{color:#b42318;margin:0 0 6px}'
    + '#gSig{width:100%;height:180px;display:block;touch-action:none}'
    + 'select{width:100%;padding:11px 12px;border:1px solid #dde1e6;border-radius:8px;font-size:16px;background:#fff;color:#111}';

  function lang() { var l = 'KR'; try { l = localStorage.getItem('bts_lang') || 'KR'; } catch (e) { /* 무시 */ } return G[l] ? l : 'KR'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var HL = /강제퇴실|환불은 불가|일절 책임을 지지 않습니다|forced move-out|non-refundable|not liable for any loss|強制退去|返金不可|一切責任を負いません|强制退房|不予退还|概不负责/g;
  function hl(s) { return esc(s).replace(HL, '<strong class="hl">$&</strong>'); }

  /** 동의서 본문 HTML (계약서 화면 보기 / 보호자 화면 공용) */
  function docHtml(l) {
    var t = G[l] || G.KR;
    return '<h2 class="dtitle">' + esc(t.docTitle) + '</h2>'
      + t.doc.map(function (x) { return '<p>' + hl(x) + '</p>'; }).join('')
      + '<h2 class="dtitle">' + esc(t.privTitle) + '</h2><p>' + esc(t.privIntro) + '</p>'
      + '<table><tr>' + t.privHead.map(function (h) { return '<td><b>' + esc(h) + '</b></td>'; }).join('') + '</tr>'
      + t.privRows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</table><p>● ' + esc(t.privRefuse) + '</p>';
  }

  function injectCss() {
    if (document.getElementById('guardCss')) return;
    var st = document.createElement('style'); st.id = 'guardCss'; st.textContent = CSS; document.head.appendChild(st);
  }

  /** 계약서 화면: 미성년 항목 문구 적용 */
  function applyMinor(l) {
    injectCss();
    var t = G[l] || G.KR;
    Array.prototype.forEach.call(document.querySelectorAll('[data-g]'), function (el) { var v = t[el.dataset.g]; if (v) el.textContent = v; });
  }

  window.GUARD = { T: G, docHtml: docHtml, applyMinor: applyMinor, lang: lang };

  /* ===================== 보호자 화면 (?g=) ===================== */
  var token = new URLSearchParams(location.search).get('g');
  if (!token) return;
  if (/KAKAOTALK/i.test(navigator.userAgent)) return; // app.js가 외부 브라우저로 전환

  var API = (window.APP_CONFIG || {}).API_URL;
  var $ = function (id) { return document.getElementById(id); };
  var st = { lang: lang(), res: null, idPhoto: null, fam: null, famName: '', showDoc: true };
  var pad;
  function T() { return G[st.lang]; }
  function f(s, m) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return m[k] == null ? '' : m[k]; }); }

  function api(body) {
    body.t = token; body.ua = navigator.userAgent;
    return fetch(API, { method: 'POST', body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('서버 응답 오류 (' + r.status + ')'); return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || '처리 중 오류'); return j; });
  }
  function view(v) {
    ['vLoading', 'vError', 'vDone', 'vForm', 'vKakao', 'vGuard'].forEach(function (x) { if ($(x)) $(x).hidden = x !== v; });
    window.scrollTo(0, 0);
  }
  function fail(m) { $('errMsg').textContent = m; view('vError'); }
  function fmtPhone(v) {
    var d = v.replace(/[^0-9]/g, '').slice(0, 11);
    if (d.indexOf('02') === 0) {
      if (d.length < 3) return d; if (d.length < 6) return d.slice(0, 2) + '-' + d.slice(2);
      if (d.length < 10) return d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
      return d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6, 10);
    }
    if (d.length < 4) return d; if (d.length < 8) return d.slice(0, 3) + '-' + d.slice(3);
    if (d.length < 11) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
  }
  function age(b) {
    var p = b.split('-').map(Number), t = new Date(), a = t.getFullYear() - p[0];
    if (t.getMonth() + 1 < p[1] || (t.getMonth() + 1 === p[1] && t.getDate() < p[2])) a--;
    return a;
  }

  function renderLangs() {
    var L = (window.I18N && window.I18N.LANGS) || ['KR', 'EN', 'JP', 'CH'];
    $('langs').innerHTML = L.map(function (l) { return '<button class="' + (l === st.lang ? 'on' : '') + '" data-l="' + l + '">' + l + '</button>'; }).join('');
    Array.prototype.forEach.call($('langs').querySelectorAll('button'), function (b) { b.addEventListener('click', function () { setLang(b.dataset.l); }); });
  }

  /** 입력값 보존하며 화면 다시 그림 */
  function snapshot() {
    var o = {};
    Array.prototype.forEach.call(document.querySelectorAll('#vGuard input, #vGuard select'), function (el) {
      if (!el.id) return; o[el.id] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return o;
  }
  function restore(o) {
    Object.keys(o).forEach(function (k) { var el = $(k); if (!el) return; if (el.type === 'checkbox') el.checked = o[k]; else el.value = o[k]; });
  }

  function setLang(l) {
    if (!G[l]) l = 'KR';
    st.lang = l;
    try { localStorage.setItem('bts_lang', l); } catch (e) { /* 무시 */ }
    document.documentElement.lang = { KR: 'ko', EN: 'en', JP: 'ja', CH: 'zh' }[l];
    renderLangs();
    var I = window.I18N;
    if (I && I.UI[l]) { $('disclaimer').textContent = I.UI[l].disclaimer; }
    $('bizName').textContent = st.res ? (l === 'KR' ? st.res.business : (I ? I.BIZ_EN : st.res.business)) : '';
    if (st.res && !st.res.submitted) {
      var keep = snapshot();
      var sigData = pad && pad.isValid() ? pad.c.toDataURL() : null;
      render();
      restore(keep);
      syncRel(); syncAll();
      if (sigData) { var img = new Image(); img.onload = function () { pad.ctx.drawImage(img, 0, 0, pad.c.width / (window.devicePixelRatio || 1), pad.c.height / (window.devicePixelRatio || 1)); pad.length = 100; pad.strokes = 1; }; img.src = sigData; }
    }
  }

  function render() {
    var t = T(), r = st.res, m = r.minor;
    var rels = ['부', '모', '후견인', '기타'];
    var dis = st.lang !== 'KR';
    var h = '';
    if (dis) h += '<div class="notice">' + esc(window.I18N ? window.I18N.UI[st.lang].disclaimer : '') + '</div>';
    h += '<div class="card"><h2 class="gtitle">' + esc(t.docTitle) + '</h2><p class="small">' + esc(f(t.intro, { name: m.name })) + '</p>'
      + '<div class="gsum">'
      + '<div class="wide"><span>' + esc(t.place) + '</span><b>' + esc(dis && window.I18N ? window.I18N.BIZ_EN : r.business) + '</b></div>'
      + '<div class="wide"><span>' + esc(t.period) + '</span><b>' + esc(r.period.start) + ' ~ ' + esc(r.period.end || t.tbd) + '</b></div>'
      + '<div><span>' + esc(t.minor) + ' ' + esc(t.mName) + '</span><b>' + esc(m.name) + '</b></div>'
      + '<div><span>' + esc(t.mBirth) + '</span><b>' + esc(m.birth) + '</b></div>'
      + '<div><span>' + esc(t.mGender) + '</span><b>' + esc(m.gender === '남' ? t.male : (m.gender === '여' ? t.female : m.gender)) + '</b></div>'
      + '<div><span>' + esc(t.mPhone) + '</span><b>' + esc(m.phone) + '</b></div>'
      + '</div></div>';
    h += '<div class="card"><h3>' + esc(t.s1) + '</h3><div class="doc">' + docHtml(st.lang) + '</div></div>';
    h += '<div class="card"><h3>' + esc(t.s2) + '</h3>'
      + '<label>' + esc(t.name) + '</label><input id="gName" autocomplete="name">'
      + '<label>' + esc(t.birth) + '</label><input id="gBirth" type="date" value="1975-01-01" min="1920-01-01">'
      + '<label>' + esc(t.rel) + '</label><select id="gRel"><option value=""></option>'
      + rels.map(function (x) { return '<option value="' + x + '">' + esc(t.rels[x]) + '</option>'; }).join('') + '</select>'
      + '<input id="gRelEtc" class="mt6" placeholder="' + esc(t.relEtc) + '" hidden>'
      + '<label>' + esc(t.address) + '</label><input id="gAddr" placeholder="' + esc(t.addressPh) + '" autocomplete="street-address">'
      + '<label>' + esc(t.phone) + '</label><input id="gPhone" type="tel" inputmode="numeric" placeholder="010-0000-0000" maxlength="13" autocomplete="tel">'
      + '</div>';
    h += '<div class="card"><h3>' + esc(t.s3) + '</h3>'
      + '<label><b>' + esc(t.idL) + '</b></label><p class="small muted">' + esc(t.idN) + '</p>'
      + '<input id="gIdFile" type="file" accept="image/*" hidden><button class="btn sub" id="gIdBtn">' + esc(t.idB) + '</button>'
      + '<img id="gIdPrev" class="preview" alt="ID"' + (st.idPhoto ? ' src="' + st.idPhoto + '"' : ' hidden') + '>'
      + '<label style="margin-top:18px"><b>' + esc(t.famL) + '</b></label><p class="small muted">' + esc(t.famN) + '</p>'
      + '<input id="gFamFile" type="file" accept="image/*,application/pdf" hidden><button class="btn sub" id="gFamBtn">' + esc(t.famB) + '</button>'
      + '<p class="small" id="gFamPdf"' + (st.fam && st.fam.indexOf('data:application/pdf') === 0 ? '' : ' hidden') + '>' + esc(f(t.famPdf, { n: st.famName })) + '</p>'
      + '<img id="gFamPrev" class="preview" alt="doc"' + (st.fam && st.fam.indexOf('data:image') === 0 ? ' src="' + st.fam + '"' : ' hidden') + '>'
      + '</div>';
    h += '<div class="card"><h3>' + esc(t.s4) + '</h3>'
      + '<label class="chk all"><input type="checkbox" id="gAll"> <b>' + esc(t.chkAll) + '</b></label>'
      + Object.keys(r.consents).map(function (k) {
        return '<label class="chk"><input type="checkbox" id="gc_' + k + '" data-k="' + k + '"> <span>' + esc(t.consents[k] || r.consents[k]) + ' <em>' + esc(t.required) + '</em></span></label>';
      }).join('') + '</div>';
    h += '<div class="card"><h3>' + esc(t.s5) + '</h3><p class="small muted">' + esc(t.sigNote) + '</p>'
      + '<div class="sigwrap"><canvas id="gSig"></canvas></div><button class="btn sub" id="gSigClear">' + esc(t.sigClear) + '</button></div>';
    h += '<div class="card"><ul id="gErrs" class="errs" hidden></ul><button class="btn" id="gSubmit">' + esc(t.submit) + '</button>'
      + '<p class="small muted center">' + esc(t.submitNote) + '</p></div>';
    $('vGuard').innerHTML = h;

    pad = new window.SignaturePad($('gSig'));
    $('gSigClear').addEventListener('click', function () { pad.clear(); });
    $('gPhone').addEventListener('input', function () { this.value = fmtPhone(this.value); });
    $('gRel').addEventListener('change', syncRel);
    $('gIdBtn').addEventListener('click', function () { $('gIdFile').click(); });
    $('gFamBtn').addEventListener('click', function () { $('gFamFile').click(); });
    $('gIdFile').addEventListener('change', function () {
      var file = this.files && this.files[0]; this.value = ''; if (!file) return;
      window.compressImage(file).then(function (u) { st.idPhoto = u; $('gIdPrev').src = u; $('gIdPrev').hidden = false; }).catch(function (e) { alert(e.message); });
    });
    $('gFamFile').addEventListener('change', function () {
      var file = this.files && this.files[0]; this.value = ''; if (!file) return;
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        if (file.size > 6 * 1024 * 1024) { alert(T().e.famSize); return; }
        var rd = new FileReader();
        rd.onload = function () {
          st.fam = String(rd.result).replace(/^data:[^;]*;base64,/, 'data:application/pdf;base64,'); st.famName = file.name;
          $('gFamPrev').hidden = true; $('gFamPdf').textContent = f(T().famPdf, { n: file.name }); $('gFamPdf').hidden = false;
        };
        rd.readAsDataURL(file);
      } else {
        window.compressImage(file).then(function (u) {
          st.fam = u; st.famName = file.name;
          $('gFamPdf').hidden = true; $('gFamPrev').src = u; $('gFamPrev').hidden = false;
        }).catch(function (e) { alert(e.message); });
      }
    });
    var boxes = Array.prototype.slice.call(document.querySelectorAll('#vGuard input[data-k]'));
    boxes.forEach(function (b) { b.addEventListener('change', syncAll); });
    $('gAll').addEventListener('change', function () { var on = this.checked; boxes.forEach(function (b) { b.checked = on; }); });
    $('gSubmit').addEventListener('click', submit);
    view('vGuard');
    pad.resize();
  }
  function syncRel() { $('gRelEtc').hidden = $('gRel').value !== '기타'; }
  function syncAll() {
    var boxes = Array.prototype.slice.call(document.querySelectorAll('#vGuard input[data-k]'));
    $('gAll').checked = boxes.length > 0 && boxes.every(function (x) { return x.checked; });
  }

  function submit() {
    var t = T(), e = t.e, errs = [];
    var d = {
      name: $('gName').value.trim(), birth: $('gBirth').value, rel: $('gRel').value, relEtc: $('gRelEtc').value.trim(),
      address: $('gAddr').value.trim(), phone: $('gPhone').value.replace(/[^0-9]/g, ''), lang: st.lang, consents: {}
    };
    if (d.name.length < 2) errs.push(e.name);
    if (!d.birth) errs.push(e.birth); else if (age(d.birth) < (st.res.minAge || 19)) errs.push(e.adult);
    if (!d.rel || (d.rel === '기타' && !d.relEtc)) errs.push(e.rel);
    if (d.address.length < 5) errs.push(e.address);
    if (!/^0\d{8,10}$/.test(d.phone)) errs.push(e.phone);
    if (!st.idPhoto) errs.push(e.id);
    if (!st.fam) errs.push(e.fam);
    var all = true;
    Array.prototype.forEach.call(document.querySelectorAll('#vGuard input[data-k]'), function (b) { d.consents[b.dataset.k] = b.checked; if (!b.checked) all = false; });
    if (!all) errs.push(e.consent);
    if (!pad.isValid()) errs.push(e.sign);
    var ul = $('gErrs');
    if (errs.length) { ul.innerHTML = errs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); ul.hidden = false; return; }
    ul.hidden = true;
    if (!confirm(t.confirm)) return;
    d.sign = pad.toPNG(); d.idPhoto = st.idPhoto; d.fam = st.fam;
    $('overlayMsg').textContent = t.submitting; $('overlay').hidden = false; $('gSubmit').disabled = true;
    api({ action: 'gsubmit', data: d }).then(function (res) { $('overlay').hidden = true; done(res); })
      .catch(function (er) { $('overlay').hidden = true; $('gSubmit').disabled = false; alert(er.message || '제출 실패'); });
  }

  function done(res) {
    var t = T();
    var h2 = document.querySelector('#vDone h2'); if (h2) h2.textContent = t.done;
    var note = $('doneMinor'); if (note) { note.textContent = t.doneNote; note.hidden = false; }
    var a = $('pdfLink');
    if (res && res.pdfB64) {
      var bin = atob(res.pdfB64), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      a.href = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
      a.download = res.pdfName || 'consent.pdf'; a.textContent = t.pdf; a.hidden = false;
    }
    view('vDone');
  }

  function init() {
    injectCss();
    renderLangs();
    $('loadingMsg') && ($('loadingMsg').textContent = T().loading);
    if (!API) return fail('설정 오류: config.js 의 API_URL 을 확인해 주세요.');
    if (!/^[A-Za-z0-9]{22}$/.test(token)) return fail('유효하지 않은 링크입니다. 운영자에게 받은 링크를 그대로 열어 주세요.');
    api({ action: 'gview' }).then(function (res) {
      st.res = res;
      document.title = res.business + ' ' + G.KR.docTitle;
      if (res.submitted) { $('bizName').textContent = res.business; return done(null); }
      setLang(st.lang);
    }).catch(function (e) { fail(e.message); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
