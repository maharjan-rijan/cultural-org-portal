import ranjanaFont from '@/assets/fonts/NithyaRanjanaDU-Regular.otf'

// Look of the printed application form (A4). Used on screen and in the print / PDF window, so both are identical.
// The Ranjana font is loaded here too, because the print window does not have the site's CSS.
const ranjanaUrl = typeof window === 'undefined' ? ranjanaFont : new URL(ranjanaFont, window.location.href).href

export const sheetCss = `
@font-face{font-family:"SheetRanjana";src:url("${ranjanaUrl}") format("opentype");font-display:block}
.sheet{box-sizing:border-box;width:210mm;min-height:297mm;margin:0 auto;padding:10mm 12mm 14mm;background:#fff;color:#111;
  font:12.5px/1.45 "Noto Sans Devanagari","Mukta","Segoe UI",system-ui,sans-serif;position:relative}
.sheet *{box-sizing:border-box}
.sheet .head{display:flex;align-items:center;justify-content:space-between;gap:6mm}
.sheet .head img{width:26mm;height:26mm;object-fit:contain;border-radius:50%;flex:none}
.sheet .org{text-align:center;flex:1}
.sheet .org .ran{font-family:"SheetRanjana","Nithya Ranjana DU","Noto Serif Devanagari",serif;color:#e0141c;font-size:31px;line-height:1.15;font-weight:400}
.sheet .org .np{font-weight:800;font-size:19px;line-height:1.3;margin-top:1.5mm}
.sheet .org .sub{font-weight:800;font-size:19px;line-height:1.3}
.sheet .org .place{font-size:15px;margin-top:1mm}
.sheet .titlebar{position:relative;min-height:46mm;margin-top:4mm}
.sheet .title{text-align:center;padding-top:9mm;padding-right:40mm;padding-left:0}
.sheet .title .np{font-weight:700;font-size:20px}
.sheet .title .en{font:700 17px/1.3 Georgia,"Times New Roman",serif;margin-top:2mm}
.sheet .photo{position:absolute;right:0;top:0;width:36mm;height:44mm;border:3px solid #111;display:flex;align-items:center;justify-content:center;
  font-weight:800;font-size:22px;overflow:hidden;background:#fff}
.sheet .photo img{width:100%;height:100%;object-fit:cover;display:block}
.sheet hr{border:0;border-top:1.5px solid #888;margin:2mm 0 0}
.sheet h2{font-size:14px;font-weight:700;margin:5mm 0 1.5mm;padding-bottom:1mm;border-bottom:1px solid #999}
.sheet table{width:100%;border-collapse:collapse;table-layout:fixed;margin-top:1mm}
.sheet th,.sheet td{border:1px solid #bbb;padding:1.6mm 2.4mm;text-align:left;vertical-align:middle;word-wrap:break-word;overflow-wrap:anywhere}
.sheet th{font-weight:700;font-size:11.5px;width:22%}
.sheet td{font-size:12px}
.sheet tr:nth-child(even) th,.sheet tr:nth-child(even) td{background:#f1f1f1}
.sheet tr.top th,.sheet tr.top td{background:#fff}
.sheet .appno{letter-spacing:1px}
.sheet .auto{color:#777;font-style:italic;letter-spacing:0}
.sheet .sign{display:flex;justify-content:space-between;gap:10mm;margin-top:16mm;font-weight:700;font-size:14px}
.sheet .sign span{flex:1;display:flex;align-items:flex-end;gap:3mm;white-space:nowrap}
.sheet .sign i{flex:1;border-bottom:1px solid #111;height:1px;margin-bottom:2px}
.sheet .foot{margin-top:8mm;font-size:10.5px;color:#555}
@media print{.sheet{box-shadow:none;margin:0;width:auto;min-height:0}}
@page{size:A4;margin:0}
`
