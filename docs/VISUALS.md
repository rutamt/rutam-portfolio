# Visuals to capture

The site should show each project working, not just describe it. Aim for one "it works" visual and one "how it's built" visual per project.

## Fix first: RISC-V testbenches

In the public repo, `riscv_pipelined_top_tb` (8 failed checks) and `instr_mem_tb` fail with `mem/instructions.mem`. Both expect a different program from that Fibonacci one. Commit the expected program under its own name and point the testbenches at it, so the "verified" claim can be reproduced.

## Checklist

In priority order. Files go in `public/projects/<slug>/`.

### 1. RISC-V core (`riscv-pipelined-core`)

- [ ] `demo.mp4`, 15–20 s board video. Set `sw[15]` up (manual clock) and `sw[1:0]=11` (writeback value), then press `btnU` to step. Fibonacci numbers should appear in hex.
- [ ] `cover.png`, five-stage pipeline diagram with forwarding and stall paths, drawn in RTLMake.
- [ ] `waveform.png`, one forward and one stall. After fixing the testbench, from a `build/` folder in that repo:
  `iverilog -g2012 -I ../rtl -o rv ../testbenches/riscv_pipelined_top_tb.v && vvp rv && gtkwave pipelined_sim.vcd`
- [ ] `utilization.png` and `timing.png`, the Vivado summaries.

### 2. Simon game (`simon-game`)

The block diagram and state diagram from the team repo are already on the page.

- [ ] `demo.mp4`, 15-20 s board video: flip `sw[0]` up, clear 4 or 5 rounds, miss on purpose so all five LEDs light, then flip `sw[1]` to show the high score. Film from straight above with the LEDs, buttons and display in frame.
- [ ] `cover.png`, a close photo of the board mid-game with one LED lit and a score showing.
- [ ] `waveform.png`, one full round: LEDs playing back, the button presses, then the score going up. In the team repo: `make sim_top && make waves MOD=top_golden`.
- [ ] Optional: `timing.png` and `utilization.png` from the reports `make bit` writes to `build/vivado/`.

### 3. RTLMake (`rtlmake`)

- [ ] `cover.png`, a real design with routed wires.
- [ ] `demo.mp4`, 10–15 s: place parts, wire, simulate, export SystemVerilog (Cmd+Shift+5 records the screen).
- [ ] `loop-detection.png`, the combinational loop warning.
- [ ] `export.png`, a schematic next to its exported SystemVerilog.

### 4. FPGA calculator (`fpga-calculator`)

- [ ] `demo.mp4`: set both operands on the switches and press each operation button. Film in landscape from straight above.
- [ ] `cover.png`, a photo of the board showing a result.
- [ ] `block-diagram.png`: switches → arithmetic and divider → BCD → display multiplexer, drawn in RTLMake.
- [ ] `schematic.png`: open `calculator.xpr` in Vivado, then Open Elaborated Design.

### 5. UART (`uart-controller`)

- [x] `cover.png`, a waveform with the start bit, 8 data bits, stop bit and `rx_done_tick`:
  `iverilog -g2012 -o uart *.v && vvp uart && gtkwave dump.vcd`
- [x] `block-diagram.png`: baud generator, transmitter, receiver.

### 6. ALU (`alu-8bit`)

- [x] `cover.png`, a waveform stepping through the operations:
  `iverilog -g2012 -o alu ALU.v ALU_tb.v && vvp alu && gtkwave dump.vcd`
- [x] `block-diagram.png`, drawn in RTLMake.

### 7. Binary-to-BCD (`binary-to-bcd`)

- [x] `cover.png`, a diagram of 255 going through double dabble, shift by shift.
- [x] `waveform.png`. First add this to the testbench, then run it like the others:
  `initial begin $dumpfile("dump.vcd"); $dumpvars(0, bin_to_bcd_tb); end`

## Elsewhere on the site

- **Home previews and the projects list** don't show images yet. That needs a code change once the `cover.png` files exist.
- **About page** (optional): a photo of you at the bench or with the Basys 3 board. This also needs a small code change.

## Capture tips

- Waveforms: show only 5–8 signals and zoom until values are readable. If GTKWave won't open, load the `.vcd` at app.surfer-project.org.
- Screenshots and covers: 16:9, about 1600×900, dark theme to match the site.
- Videos: MP4 (H.264), silent, under 5 MB. HandBrake converts and shrinks screen or phone recordings.
- Leave out anything private: usernames in file paths, other windows, faces of other people.

## Adding one to a page

Cover image, in the project's frontmatter:

```yaml
coverImage: /projects/<slug>/cover.png
coverAlt: What the image shows, in one sentence
```

Another image, in the body:

```md
![What the image shows](/projects/<slug>/waveform.png)
```

Video, in the body:

```mdx
<video src="/projects/<slug>/demo.mp4" controls muted loop playsInline aria-label="What the video shows" />
```

Then run `npm run dev` to check it, and `npm test` before committing.
