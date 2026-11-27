# Terra Security

لوحة تحكم أمنية (React + Vite): الداشبورد، فحص الكاميرات، خريطة الموقع، مركز الطوارئ، تفاصيل الحادث، وسجل الحوادث.

## التشغيل

```bash
npm install
npm run dev      # تشغيل بيئة التطوير
npm run build    # بناء نسخة الإنتاج في dist/
npm run preview  # معاينة نسخة الإنتاج
```

## هيكل المشروع

```
src/
  main.jsx            نقطة الدخول
  App.jsx             الحالة العامة والتنقل
  styles.css          كل الأنماط (الوضع الداكن والفاتح)
  data.js             بيانات الكاميرات والتنبيهات والخرائط
  utils.js            localStorage، التشفير، معالجة الصور
  incidents.js        أنواع/درجات/حالات الحوادث، البيانات التجريبية، الإجراءات، الفلاتر، الإحصائيات، تصدير CSV
  pages/              Dashboard / Cameras / MapTab / Emergency / IncidentDetails / History
  components/         Frame, Sheet, AlertRow, AuthSheet, PhotoPick, Icons, sheets,
                      incidentSheets (Assign / Resolve / Export / Activity / Team),
                      IncidentCard, FilterBar, Badges, Charts, Empty, PageHead
```

## ملاحظة أمنية

تسجيل الدخول هنا نموذج تجريبي: الحسابات وهاشات كلمات المرور محفوظة في `localStorage`
وليست مصادقة حقيقية. قبل الاستخدام الفعلي لازم تستبدلها بباك إند ومصادقة حقيقية.

## بيانات تجريبية (Demo)

الحوادث وفريق الأمن في `src/incidents.js` و`src/data.js` بيانات تجريبية وموسومة بـ "Demo data" في الواجهة.
الإجراءات (Acknowledge / Assign / In Progress / Resolve) شغالة داخل الذاكرة فقط وتتصفّر عند إعادة تحميل الصفحة.
كل الكاميرات لقطات ثابتة (Static snapshots) ولا يوجد بث مباشر. لا يوجد باك إند أو Firebase بعد.

## كيف تجرّب الصفحات الجديدة

1. `npm install` ثم `npm run dev`.
2. **Emergency Center**: جرّب Acknowledge ← Assign Member ← Mark In Progress ← Resolve (بتأكيد وملاحظة)، والبحث والفلاتر.
3. **Incident Details**: اضغط View Details من أي حادث، وشوف الـ Timeline وجرّب Attach image.
4. **Incident History**: ابحث بـ INC-1012، فلتر بالنوع/الخطورة/الحالة/التاريخ، ثم Export CSV.
5. **Cameras**: فلاتر الدور (Ground/Upper/Parking/Rooftop) والحالة (Fresh/Stale/Offline/Flagged) والبحث.
6. **Map**: اضغط على نقطة كاميرا لعرض تفاصيلها؛ الكاميرات ذات الحوادث النشطة عليها حلقة حمراء. الباركينج غير معروض لأنه لا يوجد له مخطط.
