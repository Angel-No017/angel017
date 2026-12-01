把你的作品圖片、圖標、背景圖等放到這個文件夾裡。

【替換普通圖片】
在 HTML 中找到【此處替換圖片】的位置，
把 <div class="placeholder">...</div> 換成：
<img src="images/你的圖片文件名.jpg" alt="作品標題">
外層 .media 要保留，它负责鎖定比例、防止圖片變形。

【替換首頁背景】
index.html 的 .hero__bg 裡支持圖片或短視頻，二選一：
圖片：<img src="images/hero-bg.jpg" alt="">
短動畫：<video autoplay muted loop playsinline><source src="images/hero-bg.mp4" type="video/mp4"></video>

【圖片比例 class】
.media--3-4   豎版 3:4
.media--1-1   方形 1:1
.media--4-3   橫版 4:3
.media--16-9  橫版 16:9（橫版插畫推荐）
.media--9-16  長圖 9:16

【作品頁分類 data-category】
illustration 插畫 / wallpaper 壁紙 / avatar 頭像 /
bust 半身 / design 設計 / other 其他
一張作品可寫多個，用空格隔開。
