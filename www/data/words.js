// [word, meaning, example, Arabic]
const p=s=>s.trim().split('\n').map(l=>l.split('|'));
export const WORDS={
A1:p(`kitchen|the room where you cook|We eat in the kitchen.|مطبخ
cheap|not costing much money|This shirt is cheap.|رخيص
early|before the usual time|I get up early.|مبكر
tired|needing to rest or sleep|I am tired after work.|تعبان
near|not far away|The school is near my house.|قريب
buy|to get something by paying|I buy bread every day.|يشتري
weather|sun, rain, wind and heat|The weather is hot today.|طقس
busy|having a lot to do|She is busy this morning.|مشغول
hungry|wanting to eat|The children are hungry.|جائع
street|a road in a town|Our street is quiet.|شارع
begin|to start|The lesson begins at nine.|يبدأ
clean|not dirty|My room is clean.|نظيف
always|every time|He always drinks tea.|دائمًا
ticket|a paper or code you buy to travel or enter|I have a bus ticket.|تذكرة
sick|not well|He is sick today.|مريض
quiet|with little noise|The library is quiet.|هادئ`),
A2:p(`borrow|to take something and give it back later|Can I borrow your pen?|يستعير
arrive|to reach a place|The train arrives at six.|يصل
journey|a trip from one place to another|The journey takes two hours.|رحلة
choose|to decide which one you want|Choose a colour.|يختار
crowded|full of people|The bus was crowded.|مزدحم
neighbour|a person who lives near you|Our neighbour is a teacher.|جار
improve|to become or make better|I want to improve my English.|يحسّن
healthy|good for your body|Fruit is healthy.|صحي
lend|to give something for a short time|She lent me her book.|يعير
expensive|costing a lot of money|The hotel was expensive.|غالي
forget|to not remember|Don’t forget your keys.|ينسى
weigh|to measure how heavy something is|The bag weighs ten kilos.|يزن
empty|with nothing inside|The fridge is empty.|فارغ
invite|to ask someone to come|They invited us to dinner.|يدعو
safe|not dangerous|This area is safe.|آمن
receipt|a paper that shows what you paid|Keep the receipt.|وصل`),
B1:p(`environment|the air, water and land around us|Plastic harms the environment.|بيئة
increase|to become or make larger|Prices increased last year.|يزداد
advantage|something that helps or is good|One advantage is the low cost.|ميزة
avoid|to stay away from something|Avoid the city centre at five.|يتجنب
reduce|to make smaller or less|We must reduce waste.|يقلل
opinion|what someone thinks|In my opinion, it is too late.|رأي
suitable|right for a purpose or person|The film is suitable for children.|مناسب
encourage|to give someone support or confidence|My father encouraged me to study.|يشجع
affect|to change or influence something|Noise affects sleep.|يؤثر على
recent|from a short time ago|A recent study found the opposite.|حديث
attitude|the way you think or feel about something|She has a positive attitude.|موقف
solve|to find an answer to a problem|They solved the problem quickly.|يحل
local|from the area near you|We buy local vegetables.|محلي
prevent|to stop something from happening|Washing hands prevents illness.|يمنع
quantity|an amount or number|A large quantity of water was lost.|كمية
experience|knowledge you get by doing something|He has ten years of experience.|خبرة`),
B2:p(`significant|large or important enough to notice|There was a significant fall in sales.|ملحوظ
decline|to become smaller, fewer or weaker|The population declined steadily.|ينخفض
evidence|facts that show something is true|There is little evidence for this.|دليل
considerable|quite large|It took considerable effort.|كبير
contribute|to help cause or add to something|Traffic contributes to pollution.|يساهم
widespread|happening in many places|The belief is widespread.|واسع الانتشار
reluctant|not wanting to do something|He was reluctant to answer.|متردد
sustainable|able to continue without harm|We need sustainable transport.|مستدام
whereas|used to compare two different facts|He likes cities, whereas she prefers villages.|بينما
assume|to think something is true without proof|I assumed you knew.|يفترض
fluctuate|to go up and down often|Prices fluctuate during the year.|يتذبذب
consequence|a result of something|Every decision has consequences.|نتيجة
approach|a way of doing something|We need a new approach.|نهج
estimate|to guess a number using what you know|They estimate the cost at two million.|يقدّر
efficient|working well without waste|The new system is efficient.|كفوء
emphasise|to show that something is important|She emphasised the need for care.|يؤكد`),
C1:p(`inevitable|certain to happen|Some delay is inevitable.|حتمي
undermine|to make something weaker gradually|Errors undermine trust.|يقوّض
advocate|to support an idea publicly|They advocate shorter hours.|يدعو إلى
scrutiny|careful and critical examination|The plan is under scrutiny.|تدقيق
plausible|seeming likely to be true|It is a plausible explanation.|معقول
mitigate|to make something less harmful|Trees mitigate the heat.|يخفف
prevalent|common in a place or at a time|The disease is prevalent in the north.|منتشر
discrepancy|a difference between things that should match|There is a discrepancy in the figures.|تناقض
compelling|strong enough to persuade|She made a compelling case.|مقنع
allocate|to give for a particular purpose|Funds were allocated to schools.|يخصص
deteriorate|to become worse|His health deteriorated.|يتدهور
notwithstanding|in spite of|Notwithstanding the rain, they played.|على الرغم من
arbitrary|not based on reason or system|The limit seems arbitrary.|اعتباطي
coherent|clear and logically connected|The essay is coherent.|مترابط
impede|to slow down or block progress|Snow impeded the rescue.|يعيق
nuance|a very small difference in meaning|The translation loses some nuance.|فارق دقيق`),
C2:p(`ubiquitous|seeming to be everywhere|Phones are now ubiquitous.|موجود في كل مكان
equivocal|open to more than one interpretation|His answer was equivocal.|ملتبس
exacerbate|to make a bad situation worse|The law exacerbated the shortage.|يفاقم
perfunctory|done quickly and without care|He gave a perfunctory nod.|شكلي
conflate|to treat two different things as one|The article conflates cost and value.|يخلط بين
tenable|able to be defended against criticism|The theory is no longer tenable.|قابل للدفاع عنه
intractable|very difficult to deal with|It is an intractable problem.|مستعصٍ
salient|most noticeable or important|She listed the salient points.|بارز
obviate|to remove the need for something|The bridge obviates the ferry.|يغني عن
disparate|completely different from each other|He joined disparate ideas.|متباين
candour|honesty, even about difficult things|I appreciated her candour.|صراحة
nascent|just beginning to develop|The industry is still nascent.|ناشئ
vindicate|to show that someone was right|The results vindicated her.|يثبت صحة
austere|plain and without comfort|The room was austere.|متقشف
pernicious|very harmful in a gradual way|It is a pernicious myth.|خبيث الأثر
circumspect|careful to avoid risk|Officials were circumspect.|حذر`)};
