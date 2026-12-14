# 长卷漫游

[打开长卷](https://yutengzhang03.github.io/chatgpt-gallery/)

四幅用 ChatGPT 创作的长卷。前两卷沿着汴河逛花市、过虹桥，后两卷到姑苏水巷看花轿、赛龙舟。

- [卷一 · 清明上河Dora图](https://yutengzhang03.github.io/chatgpt-gallery/#doro)　15,411 × 724
- [卷二 · 《清明上河图·大白饭盛世》](https://yutengzhang03.github.io/chatgpt-gallery/#duo)　16,410 × 770
- [卷三 · 姑苏百事多Dora版](https://yutengzhang03.github.io/chatgpt-gallery/#gusu-dora)　15,376 × 444
- [卷四 · 姑苏白饭图](https://yutengzhang03.github.io/chatgpt-gallery/#gusu-rice)　15,376 × 444

拖动画面、滚动鼠标滚轮或点击下方全卷缩略图移动。点击地名跳到对应场景。双击画面放大或复原，手机支持双指缩放。

| 快捷键 | 功能 |
| --- | --- |
| ← / → | 上一景、下一景 |
| Home / End | 卷首、卷尾 |
| + / − / 0 | 放大、缩小、恢复 |
| 空格 | 开始或暂停自动漫游 |
| F | 切换全屏 |

## 本地浏览和维护

直接打开 `index.html` 即可浏览，无需安装依赖。GitHub Pages 从 `main` 分支根目录发布。

`originals/` 保存原始 PNG。网页使用 `images/` 下的 WebP 缩略图和分块图。替换原图后可用安装了 Pillow 的 Python 运行 `python build.py` 重新生成分块。在 `gallery.js` 的 `works` 中维护画卷尺寸比例和地标的水平位置。
