# SwiftKeys design: Keycaps

Everything on screen is a keycap: buttons, inputs, cards and room codes all have a flat face, a darker front edge and a hard line underneath. Pressing one pushes it down. Keep that one idea and keep everything else plain.

## Files

- `tokens.css`: the tokens the app loads. The only place a color, size or shadow is defined.
- `tokens.json`: the same tokens as data, for tools and scripts.
- `reference/`: the approved screens as HTML. Read them for layout, spacing and copy. They use inline styles and shorter variable names (`--ink`, `--cap`), so take the structure from them and the values from `tokens.css`. Do not import them. Names, scores and rivals in them are samples.

## Setup

In `src/index.css`, right after `@import "tailwindcss";`:

```css
@import "../design/tokens.css";
@source not "../design";
```

In `index.html`, load the font in place of Atkinson Hyperlegible Mono:

```html
<link
  href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

On `<html>`, set before first paint so the page does not flash:

- `data-theme`: `light` or `dark`. For "Match system", read `prefers-color-scheme` and listen for changes.
- `data-skin`: `classic`, `midnight`, `olive`, `ocean`, `berry`, `terminal`, `retro`, `fingers`.
- `data-keys`: `on` or `off`. Off hides the keyboard rows on the typing page only.

Save the choices in localStorage next to the existing `swiftkeys:` keys in `src/features/typing/storage.ts`.

## Rules

1. Use token utilities (`bg-sk-cap`, `text-sk-ink-muted`, `rounded-sk-cap`, `shadow-sk-cap`). No hex values, one-off shadows or default Tailwind grays in components.
2. Text on `accent` or on a player color is always `on-accent`, in both themes.
3. Skins color the keyboard and nothing else. Buttons, links and the race use theme colors.
4. Red means a mistake or something destructive. Never decoration.
5. One accent button per group of actions.
6. The focus ring is a 3px `ink` outline with a 3px offset. Never remove it. On the keyboard and dark panels, use `accent` for the outline.
7. Touch targets are at least 44px.
8. Labels use sentence case. Test options stay lowercase: `time`, `words`, `quote`, `custom`.
9. Motion answers something the person did, and plays once. `tokens.css` turns it all off for reduced motion, so nothing may depend on an animation to become visible.

## Moving off the old styles

The new names start with `sk-`, so they sit beside the current shadcn variables without clashing. Move one screen at a time, then delete the old ones.

| Old                                 | New                                                  |
| ----------------------------------- | ---------------------------------------------------- |
| `rgb(21,21,20)` page background     | `bg-sk-page`                                         |
| `rgb(59,207,161)`, `emerald-*`      | `sk-accent`, or `sk-key-hit` on the keyboard         |
| `text-white`, `text-neutral-100`    | `text-sk-ink`                                        |
| `text-neutral-500`, `text-gray-400` | `text-sk-ink-muted`                                  |
| `text-neutral-600` untyped letters  | `text-sk-ink-pending`                                |
| `text-red-500` mistyped letters     | `text-sk-ink-error`                                  |
| `bg-neutral-900`, `bg-zinc-900`     | `bg-sk-cap`, or `bg-sk-panel` for dark panels        |
| `font-atkinson`                     | `font-sk`                                            |
| `.dark`                             | `[data-theme="dark"]`. The `.dark` class also works. |

## Theme colors

| Token         | Light                       | Dark                     | Use                                                   |
| ------------- | --------------------------- | ------------------------ | ----------------------------------------------------- |
| `page`        | `#DDE4E5`                   | `#141B1F`                | Page background                                       |
| `ink`         | `#1E2A30`                   | `#EEF3F4`                | Main text, icons, focus ring, caret, chart line       |
| `ink-muted`   | `#4A5A62`                   | `#A9B8BE`                | Secondary text, labels, hints                         |
| `ink-pending` | `#5A6A72`                   | `#8E9EA5`                | Text not typed yet                                    |
| `ink-error`   | `#A8281C`                   | `#FF9186`                | Mistyped text, error messages, log out in the menu    |
| `cap`         | `#FBFCFC`                   | `#31404A`                | Face of buttons, inputs, cards and unselected options |
| `cap-edge`    | `rgba(30, 42, 48, 0.13)`    | `rgba(0, 0, 0, 0.3)`     | Darker front edge at the bottom of a cap              |
| `lip`         | `#1E2A30`                   | `#05080A`                | Hard 2-3px line under a raised cap                    |
| `line`        | `#B9C5C8`                   | `#34444C`                | Borders, dividers, table rules, chart grid            |
| `dialog`      | `#F1F5F5`                   | `#202B31`                | Dialogs and pop-up panels                             |
| `inset`       | `#C6D1D4`                   | `#22303A`                | Quiet panel, such as Join with a code                 |
| `panel`       | `#2B3A42`                   | `#222F37`                | Dark panel behind races, rooms and Create a room      |
| `field`       | `#FFFFFF`                   | `#141B1F`                | Text area inside a dialog                             |
| `veil`        | `rgba(221, 228, 229, 0.86)` | `rgba(20, 27, 31, 0.86)` | Wash over the text during the race countdown          |

Utilities: `bg-sk-*`, `text-sk-*`, `border-sk-*`, `fill-sk-*`, `stroke-sk-*`.

`ink-pending` in light mode is for the 34px typing text only. Small text uses `ink-muted`.

## Fixed colors

| Token           | Value                    | Use                                         |
| --------------- | ------------------------ | ------------------------------------------- |
| `accent`        | `#FFC02E`                | Primary buttons, selected options, your car |
| `on-accent`     | `#1E2A30`                | Text on accent and on player colors         |
| `accent-edge`   | `rgba(30, 42, 48, 0.16)` | Front edge of an accent cap                 |
| `danger`        | `#C9311F`                | Destructive buttons                         |
| `danger-edge`   | `rgba(0, 0, 0, 0.2)`     | Front edge of a danger or panel-control cap |
| `on-danger`     | `#FFFFFF`                | Text on danger                              |
| `panel-ink`     | `#FFFFFF`                | Text on panel                               |
| `panel-muted`   | `#C6D1D5`                | Secondary text on panel                     |
| `panel-control` | `#526772`                | Unselected options on panel, progress track |
| `panel-outline` | `#6C808A`                | Empty seat outline                          |
| `scrim`         | `rgba(30, 42, 48, 0.6)`  | Behind dialogs                              |
| `road`          | `#131C21`                | Race lane                                   |
| `road-dash`     | `#8A989E`                | Lane dashes                                 |
| `flag`          | `#FBFCFD`                | Light squares of the finish line            |
| `player-1`      | `#FFC02E`                | You, always                                 |
| `player-2`      | `#8CC4E4`                | Second player                               |
| `player-3`      | `#A3D3A2`                | Third player                                |
| `player-4`      | `#CDB2E8`                | Fourth player                               |
| `key-bad`       | `#D3372B`                | A key hit by mistake or missed              |
| `on-key-bad`    | `#FFFFFF`                | Text on key-bad                             |
| `heat`          | `#C22F20`                | Strongest step of the missed-keys map       |

## Keyboard skins

| Skin                     | Body      | Key       | Text      | Modifier  | Pressed   |
| ------------------------ | --------- | --------- | --------- | --------- | --------- |
| Classic (`classic`)      | `#2B3A42` | `#FBFCFC` | `#1E2A30` | `#526772` | `#FFC02E` |
| Midnight (`midnight`)    | `#2A2436` | `#463D57` | `#FFFFFF` | `#352E44` | `#FFB547` |
| Olive (`olive`)          | `#4C5A46` | `#F3F4EC` | `#22291F` | `#66755E` | `#F0803C` |
| Ocean (`ocean`)          | `#0E3B52` | `#DDF0F6` | `#0B2C3D` | `#2A6A88` | `#FF9E6B` |
| Berry (`berry`)          | `#E79DB6` | `#FFF6F9` | `#4A1530` | `#A83E66` | `#63D2C6` |
| Terminal (`terminal`)    | `#0C110E` | `#1D2620` | `#8CF5A8` | `#151C18` | `#8CF5A8` |
| Retro (`retro`)          | `#8B8472` | `#EFE9D8` | `#35301F` | `#C0B69E` | `#2F6E9E` |
| Finger guide (`fingers`) | `#33415F` | `#FFFFFF` | `#1D2740` | `#5B6B8E` | `#FFFFFF` |

Finger guide also sets `finger-1` to `finger-4`, from little finger to index. Every letter key uses its finger token as its background. In the other skins those tokens equal `key`, so the keyboard component needs no special case.

- `finger-1`: `` ` 1 q a z 0 - = p [ ] \ ; ' / ``
- `finger-2`: `2 w s x 9 o l .`
- `finger-3`: `3 e d c 8 i k ,`
- `finger-4`: `4 5 r t f g v b 6 7 y u h j n m`

`heat-0` to `heat-4` color the missed-keys map in Statistics. Text is `key-ink`, and `on-key-bad` on `heat-4`.

## Type

Rubik in 400, 500 and 600. Use tabular numbers for anything that counts.

| Token             | Size  | Line height | Tracking | Use                                       |
| ----------------- | ----- | ----------- | -------- | ----------------------------------------- |
| `text-sk-caption` | 15px  | 1.4         | 0        | Chart labels, small labels                |
| `text-sk-ui`      | 16px  | 1.45        | 0        | Buttons, form help, menus                 |
| `text-sk-body`    | 17px  | 1.45        | 0        | Default text                              |
| `text-sk-lead`    | 18px  | 1.45        | 0        | Text under a page title                   |
| `text-sk-field`   | 19px  | 1.2         | 0        | Inputs, hero text, large buttons use 18px |
| `text-sk-brand`   | 20px  | 1.2         | 0        | SwiftKeys name, dialog titles             |
| `text-sk-heading` | 26px  | 1.2         | 0        | Section headings (h2)                     |
| `text-sk-stat`    | 30px  | 1.2         | 0        | Numbers in a stats row                    |
| `text-sk-typing`  | 34px  | 54px        | 0        | Text being typed, 26px under 760px wide   |
| `text-sk-count`   | 40px  | 1.1         | -0.02em  | Timer, profile name                       |
| `text-sk-title`   | 52px  | 1.08        | -0.02em  | Page title (h1), 44px under 760px wide    |
| `text-sk-hero`    | 76px  | 1           | -0.03em  | Home headline, 44px under 760px wide      |
| `text-sk-score`   | 112px | 0.9         | -0.03em  | Result wpm                                |

## Corners

| Token               | Value | Use                                      |
| ------------------- | ----- | ---------------------------------------- |
| `rounded-sk-bar`    | 4px   | Progress bars, small swatches            |
| `rounded-sk-key`    | 8px   | Keyboard keys, options, menu items, road |
| `rounded-sk-badge`  | 9px   | Logo badge                               |
| `rounded-sk-cap`    | 10px  | Buttons                                  |
| `rounded-sk-field`  | 12px  | Text inputs                              |
| `rounded-sk-tile`   | 14px  | Room code tiles, seats, account menu     |
| `rounded-sk-card`   | 16px  | Practice cards, podium                   |
| `rounded-sk-dialog` | 18px  | Dialogs, avatar                          |
| `rounded-sk-case`   | 22px  | Keyboard, race panel, room panels        |

## Borders

| Token                  | Value | Use                                           |
| ---------------------- | ----- | --------------------------------------------- |
| `--sk-border-hairline` | 1px   | Dividers, table rules                         |
| `--sk-border-strong`   | 2px   | Empty outlines, footer rule, dialog text area |
| `--sk-border-focus`    | 3px   | Focus ring, selected skin                     |

Caps never have a border. Their edge comes from the shadow.

## Shadows

| Token                    | Use                                      |
| ------------------------ | ---------------------------------------- |
| `shadow-sk-cap`          | Raised button, input                     |
| `shadow-sk-cap-accent`   | Raised accent button                     |
| `shadow-sk-cap-danger`   | Raised danger button                     |
| `shadow-sk-option`       | Unselected option on the page            |
| `shadow-sk-option-panel` | Unselected option on a panel or keyboard |
| `shadow-sk-key`          | Resting key                              |
| `shadow-sk-key-down`     | Pressed key                              |
| `shadow-sk-card`         | Practice card, code tile, podium         |
| `shadow-sk-case`         | Under the keyboard and race panel        |
| `shadow-sk-popover`      | Account menu, keyboard menu              |
| `shadow-sk-ring`         | Selected skin, next code box             |

## Spacing and sizes

| Token               | Value  | Use                                              |
| ------------------- | ------ | ------------------------------------------------ |
| `sk-key-gap`        | 7px    | Between keys and between options                 |
| `sk-sm`             | 12px   | Between buttons                                  |
| `sk-md`             | 20px   | Inside groups, page padding top                  |
| `sk-lg`             | 28px   | Between blocks                                   |
| `sk-xl`             | 48px   | Between sections in Statistics                   |
| `sk-2xl`            | 72px   | Between sections on Home                         |
| `sk-gutter`         | 24px   | Page side padding                                |
| `sk-case`           | 16px   | Padding inside the keyboard                      |
| `sk-size-page`      | 1080px | Content width                                    |
| `sk-size-option`    | 44px   | Options and icon buttons (smallest touch target) |
| `sk-size-key`       | 48px   | Keyboard key height                              |
| `sk-size-button`    | 48px   | Button height                                    |
| `sk-size-button-lg` | 58px   | Large button height                              |
| `sk-size-field`     | 60px   | Input height                                     |

Use them with any spacing utility: `gap-sk-key-gap`, `px-sk-gutter`, `h-sk-size-key`, `max-w-sk-size-page`.

## Motion

| Token                 | Value                            | Use                       |
| --------------------- | -------------------------------- | ------------------------- |
| `--sk-duration-press` | 80ms                             | Key and button press      |
| `--sk-duration-caret` | 90ms                             | Caret glide               |
| `--sk-duration-swap`  | 160ms                            | Colors, car, progress bar |
| `--sk-duration-line`  | 240ms                            | Text moving up a line     |
| `--sk-duration-theme` | 260ms                            | Light to dark             |
| `--sk-duration-enter` | 420ms                            | Things appearing          |
| `ease-sk-out`         | `ease-out`                       | Presses and colors        |
| `ease-sk-settle`      | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Things arriving           |
| `ease-sk-pop`         | `cubic-bezier(0.2, 1.4, 0.4, 1)` | Start race button         |
| `ease-sk-drive`       | `linear`                         | Car and progress bar      |

| Animation          | Use                                                                  |
| ------------------ | -------------------------------------------------------------------- |
| `animate-sk-rise`  | Dialogs, menus, results. Stagger by 80ms                             |
| `animate-sk-wave`  | Once over the keyboard at the end. Delay: column x 28ms + row x 18ms |
| `animate-sk-blink` | Caret before the first key                                           |
| `animate-sk-pop`   | Start race button when everyone is ready                             |
| `animate-sk-hop`   | Your car, on each correct key                                        |
| `animate-sk-skid`  | Your car, on a typo                                                  |

Use a duration with `duration-(--sk-duration-press)`. To replay `hop` or `skid` on every key, restart it with the `motion` library or change the element's `key`.

## Components

**Button.** `min-h-sk-size-button rounded-sk-cap bg-sk-cap text-sk-ink font-medium shadow-sk-cap`, 20px side padding, 5px bottom padding so the label sits on the face. Accent: `bg-sk-accent text-sk-on-accent font-semibold shadow-sk-cap-accent`. Danger: `bg-sk-danger text-sk-on-danger shadow-sk-cap-danger`. Active: move down 3px in 80ms. Disabled: 55% opacity. Large: 58px high, 28px side padding, 18px text.

**Option** (filters, test settings, on/off switches). 44px high, `rounded-sk-key`, 15px medium. Selected: accent, moved down 3px, no shadow, so it looks held in. Unselected on the page: `cap` with `shadow-sk-option`. On a panel: `panel-control` with white text and `shadow-sk-option-panel`. On the keyboard: `key-mod`, and `key-hit` when selected. Use `aria-pressed`, or `role="switch"` with `aria-checked`.

**Input.** 60px high, `rounded-sk-field`, `bg-sk-cap`, `shadow-sk-cap`, 18px side padding. The label sits above in medium weight.

**Key.** 48px high, `rounded-sk-key`, `shadow-sk-key`, 17px medium letters, 14px for modifiers. Widths follow a real keyboard: a letter is 1 unit, `tab` 1.5, `caps` 1.8, `enter` 2.3, `shift` 2.3 and 2.8, `back` 2, space 8.6. States, later wins: rest, next (`key-next`), pressed (`key-hit`, down 4px, `shadow-sk-key-down`), mistyped (`key-bad`), missed in results (`key-bad` with a count such as `E x2`). Dimmed keyboard: 40% opacity on every key. The keyboard is `aria-hidden`.

**Keyboard.** `bg-sk-case rounded-sk-case shadow-sk-case`, 16px padding, 7px gaps. On the typing page the test settings are its top row and stay when the keys are hidden.

**Typing text.** Three lines of `text-sk-typing`. The current line stays second. Typed: `ink`, medium. Untyped: `ink-pending`. Wrong: `ink-error` with a 3px underline. The caret is 4 by 38px in `ink`.

**Dialog.** `bg-sk-dialog rounded-sk-dialog` over `scrim`, at most 440px wide for a confirmation and 620px with a form. Focus starts on the safe choice, Escape closes it.

**Race lane.** Road: 50px high, `bg-sk-road`, dashes 22px on and 22px off, an 18px checkered strip at the right. Below it, an 8px progress bar on `panel-control` filled in the player color. The car is 76px wide, drawn as inline SVG in `reference/Race.html`. Position is correct characters divided by total. A typo holds the car until it is fixed. Each lane shows percent and wpm, then the place at the finish.

**Table.** 1px `line` rules between rows, none after the last. Headers in `ink-muted`, regular weight.

## Screens

| Reference                                             | Route            | Notes                                                                                                 |
| ----------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------- |
| `Home.html`                                           | `/`              | Signed out                                                                                            |
| `Type.html`, `Results.html`, `CustomText.html`        | `/type`          | One page, three states                                                                                |
| `Statistics.html`                                     | `/stats` (new)   | Speed and tests come from saved history. The missed-keys map needs missed keys saved with each result |
| `SignIn.html`                                         | `/signin`        | Holds sign in, create account and reset password. Reset password is new                               |
| `Multiplayer.html`, `Room.html`, `Race.html`          | `/multiplayer`   | New. Needs a backend for rooms and live progress                                                      |
| `Account.html`                                        | `/account` (new) | Display names are new                                                                                 |
| `LoggedOut.html`                                      | After log out    |                                                                                                       |
| `Header.html`, `Keyboard.html`, `KeyboardPicker.html` | Shared           | Build these first                                                                                     |

Under 760px wide, headers and toolbars wrap, grids become one column, keys shrink to 34px high and wide tables scroll sideways.
