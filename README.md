# Drama2Game-短剧转游戏

<kbd><strong>English</strong></kbd> &nbsp; <a href="./README.zh-CN.md"><kbd>简体中文</kbd></a>

Drama2Game automatically turns a short drama with a fight scene into a **3D mobile game in 30 minutes or less**. Viewers watch the opening, take control of the main character when the fight begins, and unlock the original ending when they win.

Works with **GPT-6.3-Astra** and later versions.

## Demos

The full previews loop without sound. Select a preview to get the MP4 with audio.

### Demo 1

| [Gameplay · 0:36](./video/demo1.mp4?raw=true) | [Original short drama · 0:20](./video/demo1_drama.mp4?raw=true) |
| :---: | :---: |
| [![Demo 1 gameplay](./video/previews/demo1.webp)](./video/demo1.mp4?raw=true) | [![Demo 1 original short drama](./video/previews/demo1_drama.webp)](./video/demo1_drama.mp4?raw=true) |

### Demo 2

| [Gameplay · 0:30](./video/demo2.mp4?raw=true) | [Original short drama · 0:20](./example/source/fight.mp4?raw=true) |
| :---: | :---: |
| [![Demo 2 gameplay](./video/previews/demo2.webp)](./video/demo2.mp4?raw=true) | [![Demo 2 original short drama](./video/previews/fight.webp)](./example/source/fight.mp4?raw=true) |

## How to Use

Place the full video and any optional reference images in the folders shown below.

```text
example/
├── source/
│   └── fight.mp4       # Full short drama
├── scene/
│   └── scene.png       # Location reference (optional)
├── character/
│   └── main.png        # Main character design (optional)
├── enemy/
│   ├── lead.png        # Lead opponent design (optional)
│   └── enemy.png       # Other opponent design (optional)
```

From the repository root, run the [Drama2Game skill](./skills/drama2game/SKILL.md) with this prompt.

```text
Use $drama2game to turn the short drama in ./example/ into a playable 3D mobile game.
```

## Contact & Contribute

You're free to use, modify, and redistribute the original work in this repository for any purpose, including commercial projects. A credit or link back to Drama2Game is appreciated and entirely optional.

Pull requests are welcome. Share a new skill, contribute a project, or join the **AI4Fun WeChat group** to talk with us about Drama2Game.

<p align="center">
  <a href="./video/group1214.jpg"><img src="./video/group1214.jpg" width="350" alt="Scan to join the AI4Fun WeChat group"></a>
</p>

### Why AI4Fun?

AI helps us get more work done in less time. **What would we love to do with the time we get back?**

Some of life's most memorable moments come from play, discovery, and experiences we share with others. When we measure the value of AI, we want to count the joy it brings alongside the hours it saves.

That's why we started **AI4Fun**. Our WeChat group is dedicated exclusively to sharing and discussing AI projects and ideas that bring people joy, from a playful thought to a finished game.
