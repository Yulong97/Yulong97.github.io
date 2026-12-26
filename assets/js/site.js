/**
 * Menu
 */
 $("a.menu-icon").on("click", function(event) {
   var w = $(".menu");

   w.css({
     display: w.css("display") === "none"
      ? "block"
      : "none"
   });
 });

/**
 * Wechat widget
 */
function moveWidget(event) {
  var w = $("#wechat-widget");

  w.css({
    left: event.pageX - 25,
    top: event.pageY - w.height() - 60
  });
}

$("a#wechat-link").on("mouseenter", function(event) {
  $("#wechat-widget").css({ display: "block" });
  moveWidget(event);
});

$("a#wechat-link").on("mousemove", function(event) {
  moveWidget(event);
});

$("a#wechat-link").on("mouseleave", function(event) {
  $("#wechat-widget").css({ display: "none" });
});

/**
 * 语言切换，偏好写入 localStorage
 */
(function() {
  var STORAGE_KEY = "site-lang";

  function applyLang(lang) {
    if (lang !== "zh") {
      lang = "en";
    }
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
    var titleMeta = document.querySelector('meta[name="i18n-title-' + lang + '"]');
    if (titleMeta) {
      document.title = titleMeta.getAttribute("content");
    }
  }

  $(".lang-btn").on("click", function() {
    applyLang($(this).attr("data-set-lang"));
  });
})();

/**
 * 每次打开正式站点的内容页记一次 PV，仅首页展示合计。
 */
(async function() {
  if (location.origin !== "https://yulong97.github.io" || document.querySelector(".not-found-container")) {
    return;
  }

  try {
    // 不蒜子按域名累计 site_pv。仅传根地址，避免带出路径、查询参数和锚点。
    const response = await fetch("https://bsz.iirose.cn/api", {
      method: "POST",
      headers: { "X-Bsz-Referer": location.origin + "/" },
      referrerPolicy: "origin",
      credentials: "omit",
      keepalive: true
    });
    if (!response.ok) throw new Error("HTTP " + response.status);

    const result = await response.json();
    const views = result.data && result.data.site_pv;
    if (result.success !== true || !Number.isSafeInteger(views) || views < 1) {
      throw new Error("Invalid site_pv");
    }

    const counter = document.getElementById("site-views");
    if (counter) {
      counter.querySelector("strong").textContent = views.toLocaleString("en-US");
      counter.hidden = false;
    }
  } catch (error) {
    // 统计被拦截或服务不可用时隐藏整行，不显示错误的零值。
    console.warn("Site views unavailable", error);
  }
})();
