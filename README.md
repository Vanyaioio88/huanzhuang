# 魔法小衣橱 3D

给小朋友玩的 3D 换装小游戏：5 种裙装、8 种发型、4 款眼镜、6 种头饰、5 种背饰、4 种鞋子、4 个舞台主题，还能自由搭配 5 套妆容（唇色、美瞳可单独换）、项链/手链/戒指和 4 种魔法棒法杖。所有造型都由 Three.js 程序化生成，无需下载模型资源。

**线上地址：<https://doll.maltose.cc>**
**GitHub：<https://github.com/Vanyaioio88/huanzhuang>**

![换装效果](./previews/desktop-star-mage.png)

## 本地开发

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # 类型检查 + 生产构建，输出到 dist/
npm run preview   # 预览生产构建
```

## 部署

项目使用 Cloudflare Workers 的静态资源托管，配置见 `wrangler.jsonc`（绑定自定义域 `doll.maltose.cc`）。

```bash
npm run build
npx wrangler login    # 首次需要；浏览器里确认授权
npx wrangler deploy   # 上传 dist/ 并绑定 doll.maltose.cc
```

推送到 GitHub 的 `main` 分支不会自动部署，发布前请在本地执行上面的部署命令。

## 这版做了什么

- 用参数化曲面替代圆柱/圆锥裙摆：轻柔褶皱、波浪裙边、多层蛋糕裙、半透明蓬蓬纱、贴合身体的围兜和肩带
- 重塑脸型：眼窝、苹果肌、下巴、鼻梁和嘴唇都有真实起伏，正面和侧面都更立体
- 新增高马尾、双麻花辫、卷卷短发 3 种发型；衣橱选项补上了中文名称
- 新增圆框、爱心、星星和酷酷墨镜 4 款眼镜，镜框颜色可换
- 进入首饰分类时，娃娃会自然抬起双手，让手链和戒指不再被裙摆挡住
- 加入 5 套妆容、独立唇色与美瞳；腮红、眼影、闪粉会跟着妆容切换
- 加入 4 款项链、4 款手链、4 款戒指，可统一换金属颜色
- 加入爱心魔杖、星星魔杖、月光法杖和蝴蝶魔杖；转圈时手臂会带着魔杖一起举起
- 连续转圈不跳帧；抬手、落地、歪头、眨眼和裙摆都有平滑过渡
- 重新构图并适配手机竖屏；拍照会带上舞台背景；补全键盘焦点与可访问标签

更多预览见 [`previews/`](./previews/)：默认造型、莓果妆容、星月小魔法师造型和手机竖屏。

## 目录

```text
src/
  components/
    Doll.tsx            娃娃、服装和动画
    Scene3D.tsx         3D 舞台、灯光、镜头与拍照
    WardrobeUI.tsx       衣橱面板
    SparkleBurst.tsx    换装时的星星粒子
  utils/
    garmentGeometry.ts  通用旋转曲面与贴合曲面的生成器
    dollGeometry.ts     各件服装/发型/翅膀的几何数据
    patterns.ts         布料花纹与织纹
    sound.ts            合成音效
  types/wardrobe.ts     数据与默认造型
  App.tsx
```
