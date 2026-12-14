# Drama2Game-短剧转游戏

<a href="./README.md"><kbd>English</kbd></a> &nbsp; <kbd><strong>简体中文</strong></kbd>

Drama2Game 能在 **30 分钟内**将一段含有打斗场面的短剧自动转化为 **3D 手机游戏**，让观众亲身参与剧情。看完开场，观众就能操控主角迎战，获胜后继续观看原剧结局。

目前适用于 **GPT-6.3-Astra** 及后续版本。

## 演示

下方预览会完整静音循环播放，点击画面可获取有声 MP4。

### 示例 1

| [游戏实录 · 0:36](./video/demo1.mp4?raw=true) | [原版短剧 · 0:20](./video/demo1_drama.mp4?raw=true) |
| :---: | :---: |
| [![示例 1 游戏实录](./video/previews/demo1.webp)](./video/demo1.mp4?raw=true) | [![示例 1 原版短剧](./video/previews/demo1_drama.webp)](./video/demo1_drama.mp4?raw=true) |

### 示例 2

| [游戏实录 · 0:30](./video/demo2.mp4?raw=true) | [原版短剧 · 0:20](./example/source/fight.mp4?raw=true) |
| :---: | :---: |
| [![示例 2 游戏实录](./video/previews/demo2.webp)](./video/demo2.mp4?raw=true) | [![示例 2 原版短剧](./video/previews/fight.webp)](./example/source/fight.mp4?raw=true) |

## 使用方法

按下方示例整理工作文件夹，只需准备完整的短剧视频，其他素材均可选。

```text
example/
├── source/
│   └── fight.mp4       # 完整短剧视频
├── scene/
│   └── scene.png       # 场景参考图（可选）
├── character/
│   └── main.png        # 主角设定图（可选）
├── enemy/
│   ├── lead.png        # 领头对手设定图（可选）
│   └── enemy.png       # 其他对手设定图（可选）
```

在仓库根目录输入下方提示词，即可运行 [Drama2Game Skill](./skills/drama2game/SKILL.md)。

```text
请使用 $drama2game，将 ./example/ 目录中的短剧制作成可玩的 3D 手机游戏。
```

## 联系与贡献

本仓库的原创内容完全开放，可自由使用、修改和再发布，欢迎用于各类商业项目。署名完全自愿。如果你愿意在作品中提及 Drama2Game 或附上项目链接，我们将非常感谢。

欢迎提交 PR，分享有趣的新 Skill 或项目。如想和我们交流 Drama2Game，欢迎加入 **AI4Fun 微信群**。

<p align="center">
  <a href="./video/group1214.jpg"><img src="./video/group1214.jpg" width="350" alt="扫码加入 AI4Fun 微信群"></a>
</p>

### 为什么创建 AI4Fun？

AI 正让我们用更少的时间完成更多工作。**省下来的时间，我们最想用来体验什么？**

工作只是生活的一部分。许多让人念念不忘的时刻，来自玩耍的乐趣、探索的惊喜，以及与他人共同经历的冒险。我们希望，衡量 AI 价值的尺度里，既有它为人们节省的时间，也有它为人们创造的快乐。

这正是我们创建 **AI4Fun** 的初衷。这个微信群只用于分享和讨论能给人带来快乐的 AI 项目与创意。从一个刚冒出来的点子，到一款已经能玩的游戏，都欢迎在这里分享。
