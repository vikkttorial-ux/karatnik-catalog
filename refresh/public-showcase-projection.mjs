new TextEncoder();
var e = (e) => String(e || "").normalize("NFC").replace(/\s+/g, "").toLocaleLowerCase("ru"), t = (e) => String(e || "").normalize("NFC").trim().replace(/\s+/g, " "), n = (n, r) => {
	let i = t(n), a = e(r);
	return a === "соколов" && (i = i.replace(/\s*№\s*\d{2}\s+\d+\s*$/u, "")), i = i.replace(/\s+/g, ""), a === "каратов" && (i = i.replace(/-РА$/iu, "")), a === "голденглоб" && (i = i.replace(/^(БрЛТннс01)_\d+(?:[,.]\d+)?см(_бцФ_(?:з585|бз585))$/iu, "$1$2"), /^(?:Кольцо)?КЛ-63(?:\/\d+(?:[,.]\d+)?\/бцФ\/з585)?$/iu.test(i) && (i = "КЛ-63")), i;
}, r = (t, r) => n(t, r).toLocaleLowerCase("ru") + "|" + e(r), i = [], a = (e, t) => String(e || "").normalize("NFC").trim() + "|" + String(t || "").normalize("NFC").trim().toLocaleLowerCase("ru"), o = /* @__PURE__ */ new WeakMap();
function s(e) {
	if (!Array.isArray(e)) return /* @__PURE__ */ new Map();
	let t = o.get(e);
	if (t && t.length === e.length) return t.aliases;
	let n = /* @__PURE__ */ new Map();
	for (let t of e) {
		if (!t?.art || !t.brand) continue;
		let e = r(t.art, t.brand);
		n.has(e) || n.set(e, /* @__PURE__ */ new Set()), n.get(e).add(a(t.art, t.brand));
	}
	return o.set(e, {
		length: e.length,
		aliases: n
	}), n;
}
function c(e, t, n = i) {
	let o = r(e, t);
	return (s(n).get(o)?.size || 0) > 1 ? "canonical:" + o : "exact:" + a(e, t);
}
//#endregion
//#region work/catalog-design-2026-11-29/publish-source/.sites-checkout/lib/selected-sale-data.mjs
var l = {
	version: 2,
	id: "selected-50-2026-11-27",
	name: "Избранные украшения −50%",
	starts_on: "2026-11-27",
	ends_on: "2026-11-29",
	timezone: "Europe/Moscow",
	discount_percent: 50,
	basis: "ПРЦ",
	stacking: "replace",
	items: [
		{
			art: "ЗК1002/Сп.3",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 1.71,
				baseAmount: 41500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/Рб",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 1.77,
				baseAmount: 43300,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/Рб.3",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 1.95,
				baseAmount: 47e3,
				quantity: 1
			}]
		},
		{
			art: "ЗК1009/Бр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16",
				grams: 1.47,
				baseAmount: 53600,
				quantity: 1
			}]
		},
		{
			art: "ЗК2018/Сп.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 1.77,
				baseAmount: 54500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1008/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16",
				grams: 1.89,
				baseAmount: 55200,
				quantity: 1
			}]
		},
		{
			art: "ЗК2015/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.59,
				baseAmount: 57200,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/6Бр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 1.71,
				baseAmount: 59100,
				quantity: 1
			}]
		},
		{
			art: "ЗК1028/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.79,
				baseAmount: 67950,
				quantity: 1
			}]
		},
		{
			art: "ЗК2032/ВБр 3",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.41,
				baseAmount: 74990,
				quantity: 1
			}]
		},
		{
			art: "ЗК1014",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 1.45,
				baseAmount: 75500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1014/Бр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 1.47,
				baseAmount: 76100,
				quantity: 1
			}]
		},
		{
			art: "ЗК1023/Бр.Сп.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.68,
				baseAmount: 77320,
				quantity: 1
			}]
		},
		{
			art: "ЗК1010/Бр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.61,
				baseAmount: 77500,
				quantity: 1
			}]
		},
		{
			art: "ЗК2018/Сп",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 2.91,
				baseAmount: 77700,
				quantity: 1
			}]
		},
		{
			art: "ЗК1029/Бр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.42,
				baseAmount: 79990,
				quantity: 1
			}]
		},
		{
			art: "ЗК2029/Бр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 1.49,
				baseAmount: 82990,
				quantity: 1
			}]
		},
		{
			art: "ЗК1005/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.84,
				baseAmount: 84500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1005/Бр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 2,
				baseAmount: 84900,
				quantity: 1
			}]
		},
		{
			art: "ЗК2021/Лонд.Топ",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.4,
				baseAmount: 89600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1020/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 1.95,
				baseAmount: 99500,
				quantity: 1
			}]
		},
		{
			art: "К1-Зл585К-229",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 2.31,
				baseAmount: 99800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1020/БрТ",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 2.88,
				baseAmount: 103800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1019",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "20,5",
				grams: 4.29,
				baseAmount: 107250,
				quantity: 1
			}]
		},
		{
			art: "ЗК2031/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 1.8,
				baseAmount: 107990,
				quantity: 1
			}]
		},
		{
			art: "ЗК2030/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.68,
				baseAmount: 109990,
				quantity: 1
			}]
		},
		{
			art: "ЗС1003/Сп.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 2.27,
				baseAmount: 11e4,
				quantity: 1
			}]
		},
		{
			art: "ЗК1015/Сп.4",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 1.94,
				baseAmount: 117600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1033/Изм",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 3.01,
				baseAmount: 122990,
				quantity: 1
			}]
		},
		{
			art: "ЗК1015/Рб.4",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 2.09,
				baseAmount: 124600,
				quantity: 1
			}]
		},
		{
			art: "С2110241",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 1,
				baseAmount: 4500,
				quantity: 1
			}]
		},
		{
			art: "С2110249",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 1,
				baseAmount: 4880,
				quantity: 1
			}]
		},
		{
			art: "С2110245",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 1,
				baseAmount: 5380,
				quantity: 1
			}]
		},
		{
			art: "С211024",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 1,
				baseAmount: 8750,
				quantity: 1
			}]
		},
		{
			art: "Б2110244",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 10250,
				quantity: 1
			}]
		},
		{
			art: "Б211024",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 10630,
				quantity: 1
			}]
		},
		{
			art: "К2110241",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 11630,
				quantity: 1
			}]
		},
		{
			art: "К2110249",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 12e3,
				quantity: 1
			}]
		},
		{
			art: "К2110246",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 13750,
				quantity: 1
			}]
		},
		{
			art: "К2110248",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 14380,
				quantity: 1
			}]
		},
		{
			art: "К2110243",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 14500,
				quantity: 1
			}]
		},
		{
			art: "К2110244",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 14500,
				quantity: 1
			}]
		},
		{
			art: "К2110247",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 14500,
				quantity: 1
			}]
		},
		{
			art: "К2110242",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 14880,
				quantity: 1
			}]
		},
		{
			art: "К2110250",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "безразм",
				grams: 1,
				baseAmount: 15750,
				quantity: 1
			}]
		},
		{
			art: "ЗС1015/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 1.25,
				baseAmount: 49500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/Вбр.3",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.67,
				baseAmount: 55100,
				quantity: 1
			}]
		},
		{
			art: "ЗК1008/Вбр.3",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.96,
				baseAmount: 56600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1016/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.58,
				baseAmount: 63900,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/ВБр.3",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 1.99,
				baseAmount: 65700,
				quantity: 1
			}]
		},
		{
			art: "ЗК2028/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.87,
				baseAmount: 67990,
				quantity: 1
			}]
		},
		{
			art: "ЗК1018/Вбр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 1.86,
				baseAmount: 69300,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ140",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 3.66,
				baseAmount: 73200,
				quantity: 1
			}]
		},
		{
			art: "ЗК1008",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 2.11,
				baseAmount: 74300,
				quantity: 1
			}]
		},
		{
			art: "ЗК1022/Вбр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 2.29,
				baseAmount: 74700,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ18А",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 3.45,
				baseAmount: 75900,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16",
				grams: 3.83,
				baseAmount: 76600,
				quantity: 1
			}, {
				store: "Ленинградская 33",
				size: "18,5",
				grams: 4.41,
				baseAmount: 88200,
				quantity: 1
			}]
		},
		{
			art: "ЗК1019/Цит",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.28,
				baseAmount: 77400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1009/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16",
				grams: 2.22,
				baseAmount: 77600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1010/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 2,
				baseAmount: 79900,
				quantity: 1
			}]
		},
		{
			art: "ЗК1009/ВБр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 2.35,
				baseAmount: 81500,
				quantity: 1
			}]
		},
		{
			art: "ЗК1019/ВБрТ",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 2.47,
				baseAmount: 83100,
				quantity: 1
			}]
		},
		{
			art: "ЗББ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19",
				grams: 4.16,
				baseAmount: 83200,
				quantity: 1
			}]
		},
		{
			art: "ЗК1016",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 3.33,
				baseAmount: 83250,
				quantity: 1
			}]
		},
		{
			art: "ЗББЛ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19",
				grams: 4.18,
				baseAmount: 83600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1019/Вбр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.62,
				baseAmount: 84900,
				quantity: 1
			}]
		},
		{
			art: "ЗК2024/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.21,
				baseAmount: 84900,
				quantity: 1
			}]
		},
		{
			art: "ЗК1024/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.26,
				baseAmount: 86400,
				quantity: 1
			}]
		},
		{
			art: "ЗК2001/Вбр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.05,
				baseAmount: 86500,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ18",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 3.62,
				baseAmount: 86880,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ110А",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19",
				grams: 4.72,
				baseAmount: 94400,
				quantity: 1
			}]
		},
		{
			art: "ЗК2027/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 2.65,
				baseAmount: 94990,
				quantity: 1
			}]
		},
		{
			art: "ЗК1017/Вбр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.86,
				baseAmount: 98700,
				quantity: 1
			}]
		},
		{
			art: "ЗК1027/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.82,
				baseAmount: 98990,
				quantity: 1
			}]
		},
		{
			art: "ЗС1003/ВБр.4",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 2.26,
				baseAmount: 99e3,
				quantity: 1
			}]
		},
		{
			art: "ББ140А",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 5.17,
				baseAmount: 103400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1007/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 2.29,
				baseAmount: 103700,
				quantity: 1
			}]
		},
		{
			art: "ЗК1007/Вбр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 2.39,
				baseAmount: 106700,
				quantity: 1
			}]
		},
		{
			art: "ЗББ110А",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 5.47,
				baseAmount: 109400,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБ18",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "45",
				grams: 5.91,
				baseAmount: 118200,
				quantity: 1
			}]
		},
		{
			art: "ЗБРУЧ115",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 6.06,
				baseAmount: 121200,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/ВБр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.8,
				baseAmount: 122400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1001/Вбр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 2.85,
				baseAmount: 123700,
				quantity: 1
			}]
		},
		{
			art: "ЗК1002/Вбр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 2.86,
				baseAmount: 123900,
				quantity: 1
			}]
		},
		{
			art: "К6",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 2.94,
				baseAmount: 126e3,
				quantity: 1
			}]
		},
		{
			art: "ЗК1023/Бр.ВБр.",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: 2.13,
				baseAmount: 128100,
				quantity: 1
			}]
		},
		{
			art: "ЗС1006/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 3,
				baseAmount: 13e4,
				quantity: 1
			}]
		},
		{
			art: "ЗК1023/ВБр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 2.22,
				baseAmount: 130800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1015/Измр.4",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18,5",
				grams: 2.09,
				baseAmount: 133600,
				quantity: 1
			}]
		},
		{
			art: "ЗС1024/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 3.35,
				baseAmount: 137700,
				quantity: 1
			}]
		},
		{
			art: "ЗС2024/ВБр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 3.35,
				baseAmount: 137700,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБИС18",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 6.59,
				baseAmount: 144980,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ320",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19,5",
				grams: 8.09,
				baseAmount: 161800,
				quantity: 1
			}]
		},
		{
			art: "ЗЦРУЧ18",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "45",
				grams: 8.22,
				baseAmount: 164400,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ120",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19,5",
				grams: 8.29,
				baseAmount: 165800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1015/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "19,5",
				grams: 2.07,
				baseAmount: 173800,
				quantity: 1
			}]
		},
		{
			art: "П13092024",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 8.9,
				baseAmount: 178e3,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБЛ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "45",
				grams: 8.96,
				baseAmount: 179200,
				quantity: 1
			}, {
				store: "Ленинградская 33",
				size: "45",
				grams: 10.09,
				baseAmount: 202e3,
				quantity: 1
			}]
		},
		{
			art: "ЗЦРУЧ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "50",
				grams: 9.02,
				baseAmount: 180400,
				quantity: 1
			}]
		},
		{
			art: "П29072024",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 9.02,
				baseAmount: 180400,
				quantity: 1
			}]
		},
		{
			art: "ЗББ120А",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "22",
				grams: 9.24,
				baseAmount: 184800,
				quantity: 1
			}]
		},
		{
			art: "ЗС1003/5.5Вбр",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 3.73,
				baseAmount: 185e3,
				quantity: 1
			}]
		},
		{
			art: "ЦБ140",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "45",
				grams: 9.51,
				baseAmount: 190200,
				quantity: 1
			}]
		},
		{
			art: "ЗЦИТ110А",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 8.7,
				baseAmount: 191400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1020/Изм.",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 2.55,
				baseAmount: 191700,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБ110",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "50",
				grams: 9.73,
				baseAmount: 194600,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ115А",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "20",
				grams: 9.22,
				baseAmount: 202840,
				quantity: 1
			}]
		},
		{
			art: "ЗК2020/ВБр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.5,
				baseAmount: 203400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1011/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 9.73,
				baseAmount: 204500,
				quantity: 1
			}]
		},
		{
			art: "ЗС2021/Топ",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 6.2,
				baseAmount: 208800,
				quantity: 1
			}]
		},
		{
			art: "ЗС1004/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 2.7,
				baseAmount: 210800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1020/Турмалин",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 3.18,
				baseAmount: 215200,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБ115",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "50",
				grams: 12.02,
				baseAmount: 240400,
				quantity: 1
			}]
		},
		{
			art: "ЦИТ140А",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "55",
				grams: 12.27,
				baseAmount: 245400,
				quantity: 1
			}]
		},
		{
			art: "ЗБИТ130",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "21",
				grams: 12.57,
				baseAmount: 251400,
				quantity: 1
			}]
		},
		{
			art: "ЗК1013/ВБр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 6.96,
				baseAmount: 258800,
				quantity: 1
			}]
		},
		{
			art: "ЗК1012/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 8.52,
				baseAmount: 305600,
				quantity: 1
			}]
		},
		{
			art: "ЗК1011",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 8.85,
				baseAmount: 333400,
				quantity: 1
			}]
		},
		{
			art: "ЗЦБА145",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "55",
				grams: 16.98,
				baseAmount: 339600,
				quantity: 1
			}]
		},
		{
			art: "ББ175А",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "21,5",
				grams: 17.15,
				baseAmount: 343e3,
				quantity: 1
			}]
		},
		{
			art: "ЗК1012",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18,5",
				grams: 10.35,
				baseAmount: 36e4,
				quantity: 1
			}]
		},
		{
			art: "ЗК1011/Бр.",
			brand: "Каратник",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 9.43,
				baseAmount: 372010,
				quantity: 1
			}]
		},
		{
			art: "ЦИТ160",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "55",
				grams: 19.95,
				baseAmount: 399e3,
				quantity: 1
			}]
		},
		{
			art: "11804518",
			brand: "Гранат",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 2.39,
				baseAmount: 52580,
				quantity: 1
			}]
		},
		{
			art: "11805487",
			brand: "Гранат",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 2.56,
				baseAmount: 56320,
				quantity: 1
			}]
		},
		{
			art: "11804477",
			brand: "Гранат",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 2.59,
				baseAmount: 56980,
				quantity: 1
			}]
		},
		{
			art: "11804527",
			brand: "Гранат",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 3.03,
				baseAmount: 66660,
				quantity: 1
			}]
		},
		{
			art: "21804518",
			brand: "Гранат",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 4.19,
				baseAmount: 92180,
				quantity: 1
			}]
		},
		{
			art: "21804527",
			brand: "Гранат",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 4.24,
				baseAmount: 93280,
				quantity: 1
			}]
		},
		{
			art: "21805487",
			brand: "Гранат",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: 4.37,
				baseAmount: 96140,
				quantity: 1
			}]
		},
		{
			art: "ЗК3026/Бр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 1.64,
				baseAmount: 129990,
				quantity: 1
			}]
		},
		{
			art: "ЗК3025/ВБр",
			brand: "Каратник",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 4.02,
				baseAmount: 349990,
				quantity: 1
			}]
		},
		{
			art: "ПдЛ52/бцФ/з585",
			brand: "ГолденГлоб",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .46,
				baseAmount: 9200,
				quantity: 1
			}]
		},
		{
			art: "КольцоЛ-73",
			brand: "ГолденГлоб",
			units: [{
				store: "Ленинградская 33",
				size: "16",
				grams: 1.47,
				baseAmount: 29400,
				quantity: 1
			}]
		},
		{
			art: "Т10201И439",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: .76,
				baseAmount: 16720,
				quantity: 1
			}]
		},
		{
			art: "КольцоЛ-75",
			brand: "ГолденГлоб",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.49,
				baseAmount: 29800,
				quantity: 1
			}]
		},
		{
			art: "Т14261И038",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.54,
				baseAmount: 33880,
				quantity: 1
			}]
		},
		{
			art: "019991",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "17",
				grams: 1.74,
				baseAmount: 33800,
				quantity: 1
			}]
		},
		{
			art: "БНН20512030",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 1.03,
				baseAmount: 20600,
				quantity: 1
			}]
		},
		{
			art: "Т14201И060",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18,5",
				grams: 1.43,
				baseAmount: 31460,
				quantity: 1
			}]
		},
		{
			art: "19591",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.62,
				baseAmount: 32400,
				quantity: 1
			}]
		},
		{
			art: "19625",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "15",
				grams: .88,
				baseAmount: 17600,
				quantity: 1
			}]
		},
		{
			art: "51-110-02427-1",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.36,
				baseAmount: 28200,
				quantity: 1
			}]
		},
		{
			art: "БГР00516060",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "19",
				grams: 5.09,
				baseAmount: 101800,
				quantity: 1
			}]
		},
		{
			art: "БЛВ10512035",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 1.44,
				baseAmount: 28800,
				quantity: 1
			}]
		},
		{
			art: "БРМ20516060",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "19",
				grams: 3.83,
				baseAmount: 76600,
				quantity: 1
			}]
		},
		{
			art: "БрТриКлвр10х2мм/онкс/з585",
			brand: "ГолденГлоб",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "безразм",
				grams: 3.81,
				baseAmount: 76200,
				quantity: 1
			}]
		},
		{
			art: "КольцоЛ-74",
			brand: "ГолденГлоб",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.73,
				baseAmount: 34600,
				quantity: 1
			}]
		},
		{
			art: "ПдЛ52/глФ/з585",
			brand: "ГолденГлоб",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .44,
				baseAmount: 8800,
				quantity: 1
			}]
		},
		{
			art: "СВ-014/С",
			brand: "ГолденГлоб",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: .44,
				baseAmount: 8800,
				quantity: 1
			}]
		},
		{
			art: "Т13061Д601",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 3.35,
				baseAmount: 67e3,
				quantity: 1
			}]
		},
		{
			art: "Т14061И157",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.25,
				baseAmount: 27500,
				quantity: 1
			}]
		},
		{
			art: "Т14201И226",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 1.52,
				baseAmount: 33440,
				quantity: 1
			}]
		},
		{
			art: "Т14261И220",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17,5",
				grams: 1.5,
				baseAmount: 33e3,
				quantity: 1
			}]
		},
		{
			art: "Т14761Д033",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "19",
				grams: 2.31,
				baseAmount: 46200,
				quantity: 1
			}]
		},
		{
			art: "ЦПКЛ30614040",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "40",
				grams: 2.64,
				baseAmount: 52800,
				quantity: 1
			}]
		},
		{
			art: "ЦПЯК10310050",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "50",
				grams: 1.84,
				baseAmount: 36800,
				quantity: 1
			}]
		},
		{
			art: "019977",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "18",
				grams: 2.12,
				baseAmount: 46640,
				quantity: 1
			}]
		},
		{
			art: "019993",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "18",
				grams: 1.66,
				baseAmount: 33300,
				quantity: 1
			}]
		},
		{
			art: "17478",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 1.62,
				baseAmount: 32400,
				quantity: 1
			}]
		},
		{
			art: "18493",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "16,5",
				grams: 1.04,
				baseAmount: 20800,
				quantity: 1
			}]
		},
		{
			art: "18717",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "19,5",
				grams: 2.88,
				baseAmount: 57600,
				quantity: 1
			}]
		},
		{
			art: "19402",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 3.06,
				baseAmount: 61200,
				quantity: 1
			}]
		},
		{
			art: "19572",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "20",
				grams: 2.4,
				baseAmount: 48e3,
				quantity: 1
			}]
		},
		{
			art: "19627",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 1.07,
				baseAmount: 21400,
				quantity: 1
			}]
		},
		{
			art: "19628",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "16,5",
				grams: .86,
				baseAmount: 17200,
				quantity: 1
			}]
		},
		{
			art: "200607",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .98,
				baseAmount: 19600,
				quantity: 1
			}]
		},
		{
			art: "20611",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .71,
				baseAmount: 14200,
				quantity: 1
			}]
		},
		{
			art: "51-110-02563-1",
			brand: "Соколов",
			units: [{
				store: "Ленинградская 33",
				size: "17,5",
				grams: 1.49,
				baseAmount: 29800,
				quantity: 1
			}]
		},
		{
			art: "51-123-02105-1",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .76,
				baseAmount: 15200,
				quantity: 1
			}]
		},
		{
			art: "51-130-02282-1",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: .59,
				baseAmount: 11800,
				quantity: 1
			}]
		},
		{
			art: "51-130-02931-1",
			brand: "Соколов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "",
				grams: 1.23,
				baseAmount: 24600,
				quantity: 1
			}]
		},
		{
			art: "БПН20412040",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "16",
				grams: 1.62,
				baseAmount: 32400,
				quantity: 1
			}]
		},
		{
			art: "ПдКругЛ01/голФ/з585",
			brand: "ГолденГлоб",
			units: [{
				store: "Ленинградская 33",
				size: "",
				grams: .93,
				baseAmount: 18600,
				quantity: 1
			}]
		},
		{
			art: "Т14201Д713",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "19",
				grams: 2.26,
				baseAmount: 49720,
				quantity: 1
			}]
		},
		{
			art: "Т14201И353",
			brand: "Каратов",
			units: [{
				store: "Гостинка (В.Е.Левин)",
				size: "17",
				grams: 1.16,
				baseAmount: 25520,
				quantity: 1
			}]
		},
		{
			art: "Т142101203",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "16",
				grams: 6.16,
				baseAmount: 123200,
				quantity: 1
			}]
		},
		{
			art: "Т14761Д356",
			brand: "Каратов",
			units: [{
				store: "Ленинградская 33",
				size: "18,5",
				grams: 2.32,
				baseAmount: 46400,
				quantity: 1
			}]
		}
	]
}, u = (e, t) => String(e || "").replace(/\s/g, "") + "|" + String(t || "").replace(/\s/g, "").toLocaleLowerCase("ru");
function d(e) {
	if (e?.version !== 2 || e.discount_percent !== 50 || e.basis !== "ПРЦ" || e.stacking !== "replace" || e.timezone !== "Europe/Moscow" || !Array.isArray(e.items) || !e.items.length) throw Error("Некорректные условия подборки −50%");
	let t = (e) => /^\d{4}-\d{2}-\d{2}$/.test(e) && Number.isFinite(Date.parse(e + "T00:00:00Z")) && (/* @__PURE__ */ new Date(e + "T00:00:00Z")).toISOString().startsWith(e);
	if (!t(e.starts_on) || !t(e.ends_on) || e.starts_on > e.ends_on) throw Error("Некорректные сроки подборки");
	let n = /* @__PURE__ */ new Set();
	for (let t of e.items) {
		let e = u(t.art, t.brand);
		if (!t.art || !t.brand || n.has(e) || !Array.isArray(t.units) || !t.units.length) throw Error("Повтор или пустой артикул подборки");
		n.add(e);
		let r = /* @__PURE__ */ new Set();
		for (let e of t.units) {
			let t = JSON.stringify([
				e.store,
				e.size,
				e.grams,
				e.baseAmount
			]);
			if (!e.store || typeof e.size != "string" || !Number.isFinite(e.grams) || e.grams <= 0 || !Number.isFinite(e.baseAmount) || e.baseAmount <= 0 || !Number.isSafeInteger(e.quantity) || e.quantity < 1 || r.has(t) || Object.keys(e).some((e) => ![
				"store",
				"size",
				"grams",
				"baseAmount",
				"quantity"
			].includes(e))) throw Error("Некорректные характеристики подборки");
			r.add(t);
		}
	}
	return e;
}
d(l);
var f = new Set(l.items.map((e) => u(e.art, e.brand))), p = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Europe/Moscow",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
function m(e = /* @__PURE__ */ new Date()) {
	let t = typeof e == "string" ? e : p.format(e);
	return t >= l.starts_on && t <= l.ends_on;
}
function h(e, t, n = /* @__PURE__ */ new Date()) {
	return m(n) && !!t && f.has(u(e.art ?? e.article, e.marka ?? e.brand)) && Object.values(e.stock_codes || {}).some((e) => Array.isArray(e) && e.includes(t));
}
var g = () => ({
	label: "−50%",
	name: "Избранные украшения −50%",
	starts_on: l.starts_on,
	ends_on: l.ends_on,
	percent: 50
}), _ = {
	starts: "2026-11-20",
	ends: "2026-11-30",
	percent: 40
}, v = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Europe/Moscow",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}), y = NaN, b = "";
function x(e = /* @__PURE__ */ new Date()) {
	if (typeof e == "string") return e;
	let t = Math.floor(e.getTime() / 6e4);
	return t !== y && (b = v.format(e), y = t), b;
}
function S(e, t = /* @__PURE__ */ new Date(), n = null) {
	let r = String(e.proba || "").trim(), i = x(t);
	return n && h(e, n, i) ? 50 : [
		"800",
		"830",
		"875",
		"925",
		"960"
	].includes(r) ? 20 : [
		"375",
		"500",
		"583",
		"585",
		"750",
		"958"
	].includes(r) ? i >= _.starts && i <= _.ends ? 40 : 20 : null;
}
function C(e, t, n = /* @__PURE__ */ new Date()) {
	let r = S(t, n, e), i = e?.prc;
	if (r === null || typeof i != "number" || !Number.isFinite(i) || i <= 0) return null;
	let a = Math.round(i * 100), o = Math.round(a * (100 - r) / 100) / 100;
	return Number.isSafeInteger(a) && o > 0 ? o : null;
}
function w(e = /* @__PURE__ */ new Date()) {
	let t = x(e), n = t >= _.starts && t <= _.ends ? "До 30 ноября включительно · золото −40% · серебро −20%" : "Золото и серебро −20%";
	return m(t) ? "Избранные украшения −50% · 27–29 ноября · " + n : n;
}
new Intl.NumberFormat("ru-RU", {
	style: "currency",
	currency: "RUB",
	maximumFractionDigits: 2
});
//#endregion
//#region work/catalog-design-2026-11-29/publish-source/.sites-checkout/lib/showcase-facets.mjs
var T = {
	КР: "Красное золото",
	Б: "Белый",
	Ж: "Жёлтый",
	"2ЦВ": "Два цвета",
	СЗ: "Два цвета",
	Ч: "Чёрный"
}, E = (e) => typeof e == "string" && e.length <= 180 && !/[<>\u0000-\u001f]/u.test(e) && !/(закуп|себестоим|ЮР\s*[-–]?\s*\d|ИНН\s*\d|УИН\s*\d|поставщик)/iu.test(e) ? e.trim() : "", D = (e) => [...new Set((Array.isArray(e) ? e : [e]).map((e) => E(String(e ?? ""))).filter(Boolean))];
function O(e, t) {
	let n = (t, n = t) => D(e.details?.[t]?.length ? e.details[t] : e[n]);
	return {
		assay: n("proba"),
		color: [...new Set(n("cvet").map((e) => T[e] || e))],
		stones: D(t ? t.split(", ") : []),
		construction: n("polnpust"),
		brand: D(e.marka),
		weave: n("char2"),
		lock: n("lock"),
		style: n("char3").filter((e) => e !== "Под бренд"),
		thickness: n("thickness"),
		stoneColor: n("stone_color"),
		cut: n("stone_cut")
	};
}
//#endregion
//#region work/catalog-design-2026-11-29/publish-source/.sites-checkout/lib/showcase-customer.mjs
var k = {
	clean: "Чистый фон",
	still: "Предметка",
	body: "На теле",
	look: "В образе",
	box: "В коробочке"
}, A = [
	[
		"изумруд",
		"Изумруд",
		"изумрудом"
	],
	[
		"сапфир",
		"Сапфир",
		"сапфиром"
	],
	[
		"рубин",
		"Рубин",
		"рубином"
	],
	[
		"топаз",
		"Топаз",
		"топазом"
	],
	[
		"аметист",
		"Аметист",
		"аметистом"
	],
	[
		"гранат",
		"Гранат",
		"гранатом"
	],
	[
		"хризолит",
		"Хризолит",
		"хризолитом"
	],
	[
		"аквамарин",
		"Аквамарин",
		"аквамарином"
	],
	[
		"цитрин",
		"Цитрин",
		"цитрином"
	],
	[
		"турмалин",
		"Турмалин",
		"турмалином"
	],
	[
		"опал",
		"Опал",
		"опалом"
	],
	[
		"оникс",
		"Оникс",
		"ониксом"
	],
	[
		"агат",
		"Агат",
		"агатом"
	],
	[
		"кварц",
		"Кварц",
		"кварцем"
	],
	[
		"жемчуг",
		"Жемчуг",
		"жемчугом"
	],
	[
		"перламутр",
		"Перламутр",
		"перламутром"
	],
	[
		"бриллиант",
		"Бриллианты",
		"бриллиантами"
	],
	[
		"фианит",
		"Фианиты",
		"фианитами"
	]
];
function j(e) {
	let t = [
		...e.details?.main_stone || [],
		...e.details?.vstavka || [],
		e.vstavka,
		e.kamni
	].filter((e) => typeof e == "string").join(" ").toLocaleLowerCase("ru");
	return A.filter(([e]) => t.includes(e)).map(([, e]) => e).join(", ");
}
function M(e) {
	let t = e.attributes?.Металл, n = String(e.attributes?.Вставки || ""), r = A.filter(([, e]) => n.split(", ").includes(e)).map(([, , e]) => e);
	return r.length ? e.type + " с " + (r.length < 3 ? r.join(" и ") : r.join(", ")) : e.type + (t === "Золото" ? " из золота" : t === "Серебро" ? " из серебра" : "");
}
//#endregion
//#region work/catalog-design-2026-11-29/publish-source/.sites-checkout/lib/showcase-service.mjs
var N = "https://vikkttorial-ux.github.io/karatnik-catalog/", P = "https://karatnik-product-photos.workspace-903713.chatgpt.site", F = async (e) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)))].map((e) => e.toString(16).padStart(2, "0")).join(""), I = (e, t = 200) => typeof e == "string" && e.length <= t && !/[<>\u0000-\u001f]/u.test(e) && !/(закуп|себестоим|ЮР\s*[-–]?\s*\d|ИНН\s*\d|УИН\s*\d|поставщик)/iu.test(e) ? e.trim() : "";
function L(e) {
	if (typeof e != "string") return "";
	if (RegExp("^" + P.replaceAll(".", "\\.") + "/api/images/[a-f0-9-]{36}$", "i").test(e)) return e;
	try {
		let t = new URL(e);
		if (t.origin === new URL("https://vikkttorial-ux.github.io/karatnik-catalog/").origin && !t.search && !t.hash && /^\/karatnik-catalog\/photos\/[^/]+\.webp$/i.test(decodeURIComponent(t.pathname)) && !/%2e|%2f|%5c/i.test(t.pathname)) return t.href;
	} catch {}
	try {
		let t = decodeURIComponent(e);
		if (!/^photos\/[^/\\]+\.webp$/i.test(t) || t.includes("..")) return "";
		let n = new URL(e, N);
		return n.origin === new URL("https://vikkttorial-ux.github.io/karatnik-catalog/").origin && n.pathname.startsWith("/karatnik-catalog/photos/") ? n.href : "";
	} catch {
		return "";
	}
}
var R = {
	КР: "Красное золото",
	Б: "Белый",
	Ж: "Жёлтый",
	"2ЦВ": "Два цвета",
	СЗ: "Два цвета",
	Ч: "Чёрный"
};
function z(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.items || []) {
		if (!n || typeof n.art != "string" || typeof n.brand != "string") continue;
		let e = c(n.art, n.brand);
		t.has(e) || t.set(e, []), t.get(e).push(n);
	}
	let n = [];
	for (let [e, r] of t) {
		let t = r.filter((e) => typeof e.updatedAt == "string" && Number.isFinite(Date.parse(e.updatedAt))).sort((e, t) => Date.parse(t.updatedAt) - Date.parse(e.updatedAt)), i = t[0] || r[0], a = [];
		for (let e of r) for (let t of [...Array.isArray(e.photos) ? e.photos : [], ...e.url ? [{ url: e.url }] : []]) t && typeof t.url == "string" && !a.some((e) => e.url === t.url) && a.push(t);
		n.push({
			...i,
			photos: a,
			updatedAt: t[0]?.updatedAt,
			modelKey: e
		});
	}
	return { items: n };
}
async function B(e, t = {}, n = /* @__PURE__ */ new Date(), i = {}) {
	if (!e || !Array.isArray(e.items) || !e.items.length || e.items.length > 2e4 || !Number.isFinite(Date.parse(e.generated_at))) throw Error("Некорректный источник витрины");
	let a = new Map(z(t).items.map((e) => [e.modelKey, e])), o = [];
	for (let t of e.items) {
		let e = I(t.art, 120), r = I(t.marka, 120), s = I(t.tip, 100);
		if (!e || !r || !s || !(t.units > 0)) continue;
		let l = await F(e + "|" + r.toLocaleLowerCase("ru")), u = O(t, j(t)), d = [];
		for (let [e, r] of Object.entries(t.stock_codes || {})) for (let i of Array.isArray(r) ? r : []) {
			if (typeof i.code != "string" || !i.code.trim()) continue;
			let r = C(i, t, n), a = I(String(i.size ?? ""), 30), o = typeof i.grams == "number" && Number.isFinite(i.grams) && i.grams > 0 ? i.grams : null, s = I(i.cvet, 60), c = s ? [T[s] || s] : u.color.length === 1 ? u.color : [];
			d.push({
				id: await F(i.code),
				size: a,
				grams: o,
				price: r,
				facets: { color: c },
				attributes: c.length ? { "Цвет металла": c.join(", ") } : {},
				baseAmount: typeof i.prc == "number" && Number.isFinite(i.prc) && i.prc > 0 ? i.prc : null,
				discount: S(t, n, i),
				store: /ленинградская/iu.test(e) ? "Ленинградская, 33" : /гостин/iu.test(e) ? "Гостинка" : ""
			});
		}
		if (!d.length) continue;
		let f = a.get(c(e, r)), p = t.__syncPhotoAt && (!f?.updatedAt || Date.parse(t.__syncPhotoAt) >= Date.parse(f.updatedAt)), m = (Array.isArray(t.photoGallery) ? t.photoGallery : []).map((e) => typeof e == "string" ? e : e?.url), h = [...p ? [
			t.__syncPhoto,
			...(f?.photos || []).map((e) => e.url),
			f?.url
		] : [
			f?.url,
			...(f?.photos || []).map((e) => e.url),
			t.photo
		], ...m].map(L).filter(Boolean), g = String(t.proba || "").trim(), _ = [
			"375",
			"500",
			"583",
			"585",
			"750",
			"958"
		].includes(g) ? "Золото" : [
			"800",
			"830",
			"875",
			"925",
			"960"
		].includes(g) ? "Серебро" : "", v = Object.entries({
			Металл: _,
			Проба: I(g, 20),
			"Цвет металла": R[t.cvet] || I(t.cvet, 60),
			Вставки: j(t),
			Исполнение: I(t.polnpust, 80)
		}).filter(([, e]) => e);
		for (let [e, t] of [
			["Плетение / вид", "weave"],
			["Тип замка", "lock"],
			["Стиль / коллекция", "style"],
			["Толщина / ширина", "thickness"],
			["Цвет вставок", "stoneColor"],
			["Огранка", "cut"]
		]) u[t].length && v.push([e, u[t].join(", ")]);
		if (u.color.length > 1) {
			let e = v.find((e) => e[0] === "Цвет металла");
			e ? e[1] = u.color.join(", ") : v.push(["Цвет металла", u.color.join(", ")]);
		}
		let y = Object.fromEntries((f?.photos || []).filter((e) => L(e.url) && Object.hasOwn(k, e.kind)).map((e) => [e.url, e.kind])), b = i.promotions?.items?.[e + "|" + r.toLocaleLowerCase("ru")]?.tags || [], x = [
			"Последнее поступление",
			"Новинка месяца",
			"Новинка",
			"Хит"
		].filter((e) => b.includes(e));
		b.includes("Вернулись в наличие") && x.push("Снова в наличии");
		let w = {
			id: l,
			article: e,
			brand: r,
			type: s,
			title: "",
			photos: [...new Set(h)],
			photoKinds: y,
			attributes: Object.fromEntries(v),
			facets: u,
			variants: d,
			tags: x,
			related: []
		};
		w.title = M(w), o.push(w);
	}
	let s = new Map(o.map((e) => [r(e.article, e.brand), e]));
	for (let e of i.sets?.sets || []) {
		let t = (e.members || []).map((e) => s.get(r(e.art, e.brand))).filter(Boolean);
		if (!(t.length < 2)) for (let e of t) e.related = [...new Set([...e.related, ...t.filter((t) => t.id !== e.id).map((e) => e.id)])];
	}
	let l = o.flatMap((e) => e.variants).filter((e) => e.discount === 50 && e.price !== null);
	return {
		generatedAt: e.generated_at,
		banner: w(n),
		sale: m(n) && l.length ? {
			...g(),
			units: l.length,
			models: o.filter((e) => e.variants.some((e) => e.discount === 50 && e.price !== null)).length
		} : null,
		products: o
	};
}
//#endregion
export { B as projectShowcase };
