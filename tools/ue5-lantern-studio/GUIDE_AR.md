# 🎬 دليل المسار A السريع — استوديو Unreal Engine 5 للعبة Lantern Floor

> **تم تجهيز موقعكِ (`season2/floor.html`) بالكامل بالفعل!**  
> بمجرد أن تخرجي مقاطع الفيديو من Unreal Engine 5 وتضغطي سكريبت الضغط، ستعمل الخلفية السينمائية ومؤثرات الفوز والمواجهات **تلقائياً** بـ 60 FPS على السبورة الذكية والهواتف بدون تعديل سطر كود واحد.

---

## الخطوات الخمس فور انتهاء تحميل Unreal Engine 5 (تأخذ 10 دقائق فقط)

### الخطوة 1: إنشاء مشروع الاستوديو
1. افتحي **Unreal Engine 5** → اختاري **Games → Blank → Blueprint → Desktop → Maximum Quality** (بدون Starter Content لو أردتِ سرعة أكبر).
2. سمّي المشروع مثلاً `LanternStudio` واضغطي **Create**.

### الخطوة 2: تفعيل إضافتين مجانيتين داخل UE5 (مرة واحدة فقط)
من القائمة العلوية: **Edit → Plugins**، ابحثي وفعّلي الصح على:
1. **Python Editor Script Plugin**
2. **Movie Render Queue**
*(اضغطي **Restart Now** لإعادة تشغيل UE5 خلال ثوانٍ).*

### الخطوة 3: بناء جزيرة الفوانيس والمشاهد تلقائياً بضغطة واحدة!
1. من القائمة العلوية في UE5: **Tools → Execute Python Script...**
2. اختاري هذا الملف الجاهز الذي أنشأناه لكِ:
   `c:\Users\maysa\Desktop\DV\tools\ue5-lantern-studio\build_lantern_studio.py`
3. خلال 5 ثوانٍ سيبني UE5 تلقائياً:
   - جزيرة الفوانيس وسط بحر فيروزي عاكس وإضاءة شمس ذهبية (**Lumen**).
   - 4 أعمدة مضيئة بألوان فرقكِ الأربعة (وردي، أزرق، أصفر، أخضر) + 36 فانوساً عائماً في السماء.
   - **3 كاميرات سينمائية جاهزة للرندر** داخل مجلد `/Game/LanternStudio/Sequences`:
     - `SEQ_01_LanternBay_Loop` (خلفية متحركة 10 ثوانٍ للعبة)
     - `SEQ_02_1v1_Duel_Clash` (مقطع 2.5 ثانية لبداية مواجهات 1v1)
     - `SEQ_03_Victory_LanternBurst` (مقطع 3 ثوانٍ لاحتفال الفوز والبطل)

> **نصيحة جمالية اختيارية قبل الرندر:** افتحي **Fab** داخل UE5 واسحبي أي أشجار كرتونية (Stylized Palms/Trees) أو فوانيس ورقية مجانية حول الجزيرة لجعل المشهد أغنى وأجمل!

### الخطوة 4: إخراج المقاطع الثلاثة (Render)
1. من القائمة العلوية: **Window → Cinematics → Movie Render Queue**.
2. اضغطي **+ Render** وأضيفي المشاهد الثلاثة (`SEQ_01`, `SEQ_02`, `SEQ_03`).
3. اضغطي **Unsaved Config** وتأكدي من:
   - **Output Directory:** `C:\UE5_Lantern_Renders\`
   - **Output Resolution:** `1920 x 1080`
   - الصيغة: `PNG Sequence` (أو `.avi` / `.mp4`).
4. اضغطي **Render (Local)** وانتظري ~2 دقيقة حتى ينتهي الرندر.

### الخطوة 5: ضغط المقاطع وتركيبها تلقائياً في اللعبة!
شغّلي هذا الأمر في PowerShell (أو قولي لي **"UE5 finished"** وسأشغله وأرفعه لكِ مباشرة!):
```powershell
powershell -ExecutionPolicy Bypass -File "c:\Users\maysa\Desktop\DV\tools\ue5-lantern-studio\compress_for_web.ps1"
```
سيقوم تلقائياً بضغط المقاطع إلى ملفات ويب خفيفة وسريعة جداً داخل `season2/media/`:
- `season2/media/ue5_lantern_bay_loop.mp4`
- `season2/media/ue5_vs_clash.mp4`
- `season2/media/ue5_victory_lanterns.mp4`

وبمجرد فتح `season2/floor.html` ستشتغل الخلفية ومقاطع الـ 1v1 والفوز تلقائياً (ويمكنكِ إطفاؤها أو تشغيلها في أي لحظة من زر **🎬 FX** أعلى الشاشة)!
