"""Case study content. One entry per page; tools/build_pages.py renders each into work/<slug>.html.

Facts come only from the resume source (Resume/master.md) and the main page. Stories, not keyword lists:
each chapter is a step of what actually happened. Keep the order below: it is also the "next case study" order.
"""

GH = "https://github.com/Zain-Usmani10"

CASES = [
 {
  "slug": "interstellar", "group": "hardware", "back": ("index.html#interstellar", "Interstellar on the main page"),
  "title": "Interstellar", "kicker": "Flight hardware · Hack the Nest 2026",
  "deck": "A laptop plans a trip to Mars. An FPGA flies it on its own, through a link blackout we cut on purpose.",
  "facts": [("Role", "Flight computer in Verilog, the serial protocol and bridge, the Python backend and orbit maths"),
            ("Team", "Four of us, one weekend. A teammate built the 3D frontend."),
            ("When", "November 2026"),
            ("Built with", "Verilog on a Terasic DE10-Lite (Intel MAX 10), Seeed XIAO ESP32S3, Python, FastAPI")],
  "nums": [("28 Bytes", "the whole mission plan"), ("3 copies", "of every flight-critical value, voted"), ("400+", "tests before any merge")],
  "figs": [("inter_setup.jpg", "Hackathon setup: the DE10-Lite driving the VGA cockpit on the monitor, the laptop running mission control"),
           ("inter_fpga_board.jpg", "Terasic DE10-Lite with the XIAO ESP32S3 bridge on header JP1 and the VGA cable"),
           ("inter_blackout.jpg", "During the blackout: contact lost, a dashed estimate behind the shuttle"),
           ("inter_mars_arrival.jpg", "Arrived at Mars: the route, the fuel used and the option to start over")],
  "chapters": [
   ("The idea", """
<p>A radio signal takes between 3 and 22 minutes to reach Mars, and contact drops completely when the Sun is in the way. A real spacecraft can't wait for permission, so it fires its burns on its own schedule.</p>
<p>Most space simulators skip that part: one program draws the planets and also decides the ship arrives. We split it the way a real mission is split. Mission control plans the trip and then can only watch. The link carries Bytes and can be cut. The shuttle knows nothing about planets. It runs the plan exactly, on time.</p>"""),
   ("Keeping the board ignorant", """
<p>The plan the laptop sends is 28 Bytes: a mission id, the departure, arrival and end ticks, and three fuel amounts in grams. There's no planet, no date and no floating point. The board never needs to know where it is going.</p>
<p>Time works the same way. Every trip runs on a fixed 100 Hz mission clock: 5 s of countdown, 30 s of flight and a 3 s tail. The board counts days to arrival with integer-only arithmetic, so it and the laptop agree to the exact day without a single float on the FPGA.</p>
<p>Every command is stop-and-wait: one in flight at a time, each answered by an ACK of 16 Bytes. A repeat with the same sequence number is acknowledged again but never applied twice, so a retry after a lost ACK can't fire a burn twice.</p>"""),
   ("Bring-up, one step at a time", """
<p>I logged bring-up on the real board separately from simulation, as milestones: heartbeat and reset, then a UART loopback, then the frame and STATUS self-test, the seven-segment cockpit, a round trip through the XIAO bridge, the VGA cockpit on a monitor, and only then full flights.</p>
<p>The loopback step is where I found out which end of header JP1 pins 1 and 2 are on: the header end, next to the R2 and R3 labels. The bridge round trip returned 21 CRC-valid STATUS frames in 2 s. Before the two boards were ever connected, I checked continuity with the power off and measured each TX idle level at about 3.3 V.</p>
<p>The Python tests and the Verilog testbenches check the same golden protocol frames, Byte for Byte. If the software and hardware sides ever disagree, a test fails on the laptop instead of the board failing on the table.</p>"""),
   ("Breaking it on purpose", """
<p>State, the record of fired burns, fuel and both burn ticks are each stored three times and read through a majority voter. Two switches on the board break that on purpose.</p>
<p>SW0 corrupts one copy. It was outvoted, the masked-fault count went from 0 to 1, and the capture burn still fired at tick 3500. SW1 makes all three copies disagree. The board latched SAFE with reason NO_MAJORITY and skipped the capture burn, so the shuttle on screen sailed past Mars.</p>
<figure class="cs-fig"><img src="assets/img/inter_chip_planner.png" alt="Quartus Chip Planner: Interstellar placed on the Intel MAX 10, with its modules highlighted" loading="lazy" decoding="async"><figcaption>Quartus Chip Planner · Interstellar on the MAX 10</figcaption></figure>
<p>Synthesis tools are good at merging identical logic, which would quietly undo all of this. I checked the fitted Quartus netlist: 101 registers in each of the three lanes, and none of them listed as removed during synthesis.</p>
<p>The limits are documented too. The plan, tick counter, voter and UART are not triplicated, and two wrong copies that agree would outvote the right one. This is a fault-injection demonstration, not radiation hardening.</p>"""),
   ("The cockpit", """
<p>The board also draws its own cockpit on a VGA monitor at 640 × 480. Nothing is stored as a picture: every pixel is worked out as it is drawn, from the stars to the lettering. The cockpit on the <a href="index.html#idemo">main page</a> is a pixel-for-pixel port of that Verilog. Click any pixel there to see the line that coloured it.</p>"""),
  ],
  "built": "Verilog, Intel Quartus, Icarus Verilog, Python, FastAPI, WebSockets, NumPy, SciPy, Astropy, pytest",
  "links": [("Source on GitHub", GH + "/Interstellar"), ("Devpost", "https://devpost.com/software/interstellar-dj7zbw")],
 },
 {
  "slug": "formula-electric", "group": "robotics", "back": ("index.html#fsae", "Formula Electric on the main page"),
  "title": "Formula Electric SAE", "kicker": "Motorsport · Lancer Motorsport · Dec 2024 – present",
  "deck": "Sensor drivers, telemetry and the first steps of autonomy for a fully electric race car.",
  "facts": [("Role", "Autonomous Navigation & Embedded"),
            ("Team", "Five engineering students on the autonomy side"),
            ("Car", "Fully electric, 120 km/h"),
            ("Built with", "Embedded C, C++, Python, SPI, I2C, Qt, SQLite, pandas, Nano C100")],
  "nums": [("450 → <300 ns", "I2C rise time on the harness"), ("14", "hardware tests gate every merge"), ("45 → <2 min", "per test-session report")],
  "figs": [],
  "chapters": [
   ("The bus that only failed on the car", """
<p>The I2C sensors worked on the bench. Then they went onto the full-length vehicle harness, and reads started failing with missing acknowledgements.</p>
<p>On the oscilloscope, the SDA and SCL rising edges were slow and rounded, about 450 ns, well past the 300 ns limit for 400 kHz fast mode. The harness had added bus capacitance, and the 10 kΩ pull-ups were too weak to charge it in time.</p>
<p>I swapped them for 2.2 kΩ, measured the rise times back under 300 ns, and the read errors stopped.</p>"""),
   ("Telemetry", """
<p>The telemetry system samples 11 vehicle-dynamics channels at 50 Hz: 550 samples a second on a 20 ms period, logged on board and shown on a Qt dashboard on Raspberry Pi OS.</p>
<p>I wrote the low-level C drivers underneath it: SPI at 1 MHz for the 6-axis IMU and the 12-bit ADC on the suspension potentiometers, and I2C in fast mode for the temperature and pressure sensors.</p>"""),
   ("The slow leak", """
<p>Over long sessions the dashboard's memory kept climbing. At 550 samples a second, a small leak compounds fast.</p>
<p>The driver allocated a read buffer for every sample and never freed it on the error path. I gave every buffer a single owner and freed it on every return path, and memory stayed flat.</p>"""),
   ("A gate in front of main", """
<p>Every merge to main now has to pass 14 hardware unit tests: one per channel, plus SPI init, I2C init and logging integrity. The gate has already paid for itself. It caught an SPI configuration change that would have broken IMU reads before it ever reached the car.</p>
<p>Reporting got the same treatment. Python and pandas scripts over the SQLite log cut each test-session report from about 45 minutes to under 2.</p>"""),
   ("Autonomy, before it touches the car", """
<p>I drive the autonomy research and development with a team of five: sourcing and labelling cone datasets, training detection models and benchmarking navigation algorithms before anything is committed to the car.</p>
<p>The vision code finds the blue and yellow cones that mark the track, plus obstacles, from a 30 fps camera, which leaves 33 ms per frame. Every change is run against simulated sensor data from 30 track scenarios: hairpins, slaloms, straights, and layouts with missing or knocked-over cones. A change only moves forward if nothing regresses. Control runs in C++ on a Nano C100 as Linux services that start at boot and restart on a crash.</p>"""),
   ("The queue that fell behind", """
<p>Whenever processing fell behind the camera, the frame queue grew without bound, and control started acting on frames that were already old.</p>
<p>I replaced it with a preallocated, fixed-size ring buffer that drops stale frames. Control always acts on the newest frame, memory stays constant, and the loop stays inside its 33 ms budget.</p>"""),
  ],
  "built": "Embedded C, C++, Python, SPI, I2C, Qt, Raspberry Pi OS, SQLite, pandas, Nano C100 (Okdo)",
  "links": [],
 },
 {
  "slug": "gait-research", "group": "robotics", "back": ("index.html#research", "Gait research on the main page"),
  "title": "Gait classification from a wearable IMU", "kicker": "Research · Micro-Nano Mechatronics Lab · May – Dec 2025",
  "deck": "A Bluetooth stream that kept losing samples, and a classifier that beat the baseline by 17.9 points once it stopped.",
  "facts": [("Role", "Undergraduate Research Intern"),
            ("Built", "The ESP32 Bluetooth firmware, the data pipeline and the classifier"),
            ("Paper", "Co-authoring the biomechanics paper"),
            ("Built with", "C++, ESP32, Bluetooth Low Energy, Python, pandas, NumPy, XGBoost")],
  "nums": [("78.9 F1", "against a 61 F1 baseline"), ("16,000", "sensor samples"), ("8", "participants recorded")],
  "figs": [("gait_shoe.jpg", "Running shoe instrumented with an IMU and pressure sensors"),
           ("gait_insole_cad.jpg", "CAD model of the sensor insole plate"),
           ("gait_sketch.jpg", "Hand-drawn system sketch of the gait device")],
  "chapters": [
   ("The stream", """
<p>The device on the shoe streams a 6-axis IMU, three axes of acceleration and three of rotation, from an ESP32 over Bluetooth Low Energy at 50 Hz. That's one sample every 20 ms, and I wrote the firmware in C++.</p>"""),
   ("Gaps, then bursts", """
<p>The early recordings looked wrong in a specific way: gaps, followed by bursts of samples arriving close together.</p>
<p>Whenever the radio was busy, notifications queued faster than the connection events could send them. Some samples were dropped silently, and others arrived late in a clump. Stitched together, the recording looked smooth and was quietly wrong.</p>
<p>I added a ring buffer in the firmware to hold samples through latency spikes, and a sequence number on every packet. The receiver now knows exactly where a sample went missing, instead of joining the data across the hole.</p>"""),
   ("Cleaning the data", """
<p>I recorded 8 participants. Automated Python sanitization used the sequence numbers to flag every gap, and removed readings saturated at the sensor's full scale, about 5 % of the raw data, before any features were extracted.</p>"""),
   ("The classifier", """
<p>Features came from 16,000 samples with pandas and NumPy. XGBoost and KNN reached 78.9 F1 under 5-fold cross-validation, against 61 for a threshold baseline. I'm co-authoring the paper on it.</p>"""),
  ],
  "built": "C++, ESP32, Bluetooth Low Energy, Python, pandas, NumPy, XGBoost, KNN",
  "links": [],
 },
 {
  "slug": "int8-accelerator", "group": "hardware", "back": ("index.html#projects", "All projects"),
  "title": "INT8 AI Accelerator IP Core", "kicker": "Digital hardware · September 2026",
  "deck": "A reusable RTL block that runs the INT8 matrix math of neural network layers, sixteen multiply-accumulates every clock.",
  "facts": [("Host", "A small open-source RISC-V soft core (PicoRV32); the accelerator, driver and testbenches are mine"),
            ("Target", "Intel MAX 10 FPGA (DE10-Lite)"),
            ("Built with", "UVM, SystemVerilog, C, RISC-V GCC, Questa, Verilator, Slang")],
  "nums": [("16", "MACs per clock"), ("INT8 → 32", "operand to accumulator bits"), ("MMIO", "registers and a done interrupt")],
  "diagram": "mac",
  "chapters": [
   ("Why an array", """
<p>A CPU does about one multiply at a time. Neural network layers are mostly matrix multiplies on 8-bit weights. A 4 × 4 systolic array of INT8 multiply-accumulate units with 32-bit accumulators does sixteen of them every clock: one matrix flows right, the other flows down, and each result accumulates in place.</p>"""),
   ("Talking to the CPU", """
<p>The array sits on a RISC-V soft core as a memory-mapped peripheral, with operand, result, control and status registers and a done interrupt.</p>
<p>I wrote a bare-metal C driver with RISC-V GCC. It writes the operands through volatile pointers, sets the start bit, and sleeps until the done interrupt. It doesn't poll.</p>"""),
   ("Verifying the block on its own", """
<p>An IP core gets reused, so it has to be right without the CPU around it. In Questa, a UVM agent takes the CPU's place on the register bus: a driver writes the registers, and a monitor watches the bus and the done interrupt. A register model describes every operand, result, control and status register.</p>
<p>Sequences send constrained-random INT8 matrices, plus the corners that break arithmetic: all −128, all +127, mixed signs, back-to-back starts, and a start while the array is still busy. The scoreboard calls the C reference model through DPI-C and checks every result. Covergroups track input signs, the overflow corners of the 32-bit sums, and start-while-busy.</p>"""),
   ("Then with the real firmware", """
<p>Block-level tests can't catch a driver that writes the wrong register. A Verilator C++ testbench runs the actual firmware on the simulated RISC-V core and checks every result against the same C reference model, on randomized 8-bit matrices.</p>
<p>One command runs it all. Slang elaboration and Verilator lint with -Wall come first, then the UVM and Verilator tests, and any error or warning fails the run. The firmware also reads the RISC-V cycle counter to compare the accelerator with a plain C triple loop. Those numbers go on this page once they're recorded.</p>"""),
  ],
  "built": "UVM, SystemVerilog, C, RISC-V GCC, Questa, Verilator, Slang",
  "links": [],
 },
 {
  "slug": "pipelined-cpu", "group": "hardware", "back": ("index.html#projects", "All projects"),
  "title": "8-Bit Pipelined Processor Core", "kicker": "Digital hardware · September 2026",
  "deck": "A three-stage CPU where back-to-back dependent instructions run with no stalls.",
  "facts": [("ISA", "10 instructions on a 4-bit opcode, four registers"),
            ("Built with", "SystemVerilog, Icarus Verilog, Verilator, Slang, GTKWave")],
  "nums": [("65,536", "operand pairs per ALU op"), ("0", "stalls with forwarding"), ("0", "-Wall warnings, gated")],
  "diagram": "cpu",
  "chapters": [
   ("A small machine", """
<p>An 8-bit datapath, four registers (R0 to R3) and ten instructions on a 4-bit opcode: NOP, ADD, SUB, AND, OR, XOR, LDI, HALT, IFEQ and JUMP. Three pipeline stages in one clock domain: Fetch, Execute and Writeback.</p>"""),
   ("Hazards", """
<p>Pipelining creates two problems. An instruction that needs the result of the one right before it would read the register before that result is written back. Forwarding the result from Writeback straight into Execute fixes it, so dependent instructions run back to back with no stalls.</p>
<p>A taken JUMP or IFEQ has the opposite problem: by the time it decides, Fetch has already grabbed the next instruction. That one instruction is flushed.</p>"""),
   ("Testing all of it", """
<p>Three self-checking testbenches cover the ALU, the register file and the full CPU. The ALU bench checks all 65,536 operand pairs for every ALU opcode. The CPU bench runs basic, hazard and branch programs that cover all ten opcodes.</p>
<p>One command runs Verilator lint with -Wall and Slang elaboration before every testbench, so a regression only passes with zero warnings.</p>"""),
  ],
  "built": "SystemVerilog, Icarus Verilog, Verilator, Slang, GTKWave",
  "links": [],
 },
 {
  "slug": "fpga-video-engine", "group": "hardware", "back": ("index.html#projects", "All projects"),
  "title": "FPGA Video Engine", "kicker": "Digital hardware · April 2026",
  "deck": "A VGA controller and frame buffer on a MAX 10, and the one-pixel shift that taught me how block RAM really works.",
  "facts": [("Board", "Terasic DE10-Lite (Intel MAX 10)"),
            ("Built with", "Verilog, Intel Quartus, Icarus Verilog, GTKWave")],
  "nums": [("4,096", "colours (12-bit)"), ("921,600", "bits of BRAM frame"), ("1 clock", "sync realigned to RAM")],
  "diagram": "vga",
  "chapters": [
   ("The timing", """
<p>640 × 480 at 60 Hz wants a 25.175 MHz pixel clock, an 800 × 525 total frame, 160 pixels of horizontal blanking and 45 lines of vertical blanking. Dividing the board's 50 MHz oscillator by two gives 25 MHz: 0.7 % slow, and inside what monitors tolerate.</p>"""),
   ("Not enough memory", """
<p>A full 640 × 480 frame at 12 bits is about 3.7 Mbit, more than the chip's block RAM. So the frame buffer holds a 320 × 240 image (921,600 bits) in dual-port M9K memory and scales it 2× on the way out. One port is for drawing and the other for video, so the drawing logic never has to fit around the monitor's timing.</p>"""),
   ("One pixel off", """
<p>The first image on the monitor was shifted by one pixel, with a stray column at the edge.</p>
<p>Block RAM returns its data one clock after the address. The pixels were arriving a cycle behind the sync signals they belonged to. I delayed sync and blanking by one clock to line them up again, and forced the colour outputs to zero during blanking. The monitor locked cleanly.</p>
<p>Sync widths and memory read timing were checked in Icarus Verilog and GTKWave before the board was programmed, and the design met timing in Quartus at 50 MHz. The same VGA port came back later in <a href="work/interstellar.html">Interstellar</a>, where the board draws its own cockpit.</p>"""),
  ],
  "built": "Verilog, Intel Quartus, Icarus Verilog, GTKWave",
  "links": [],
 },
 {
  "slug": "amplifiers", "group": "hardware", "back": ("index.html#projects", "All projects"),
  "title": "CMOS and BJT Amplifiers", "kicker": "Analog design · September 2026",
  "deck": "More resistance should have meant more gain. Instead the gain collapsed, and the reason was the operating point.",
  "facts": [("Scope", "MOSFET and BJT stages, a 3-stage amplifier, frequency response and feedback"),
            ("Built with", "LTspice")],
  "nums": [("~40 dB", "midband gain"), ("10 Hz – 100 MHz", "AC sweep"), ("~10×", "bandwidth with feedback")],
  "diagram": "amp",
  "chapters": [
   ("Biasing first", """
<p>I biased NMOS and PMOS stages and NPN and PNP stages from a 5 V supply with DC operating-point simulations, then worked out transconductance, input resistance and output resistance from the small-signal models.</p>"""),
   ("When more gain meant less", """
<p>Raising the drain resistor should have raised the gain. Instead the gain collapsed.</p>
<p>The operating point explained it. The drain-to-source voltage had fallen below the overdrive voltage, pushing the MOSFET out of saturation and into triode. I rebalanced the resistor and bias current so every transistor stayed in saturation (or forward active for the BJTs), with headroom left for the output swing.</p>"""),
   ("Three stages", """
<p>The final design is a differential pair, a common-source gain stage and a source follower, reaching about 40 dB of midband gain. AC sweeps from 10 Hz to 100 MHz traced the lower corner to the coupling and bypass capacitors, and the upper corner to Miller multiplication of the gate-to-drain capacitance in the gain stage.</p>
<p>Closing a negative feedback loop cut the gain by 20 dB and stretched the bandwidth about ten times, which is the near-constant gain-bandwidth product the theory predicts. Transient runs found the input amplitude where the output started to clip.</p>"""),
  ],
  "built": "LTspice, MOSFET and BJT small-signal models",
  "links": [],
 },
 {
  "slug": "rocket-avionics", "group": "robotics", "back": ("index.html#projects", "All projects"),
  "title": "Rocket Avionics Bay and Recovery", "kicker": "Embedded · Launch Canada",
  "deck": "Flight computers, GPS and deployment electronics for a 10,000 ft competition rocket that came back working.",
  "facts": [("Role", "All electrical systems on the avionics bay, and their integration with flight software"),
            ("Result", "14th at Launch Canada, and the Boy Scout Award"),
            ("Built with", "Featherweight Blue Raven, RRC3 altimeter, Featherweight GPS, e-matches, CAD")],
  "nums": [("10,000 ft", "launch altitude"), ("2", "altimeters, primary and backup"), ("14th", "at Launch Canada")],
  "figs": [("avbay_photo.jpg", "The finished avionics sled: flight computers, batteries and switches"),
           ("avbay_schematic.png", "Avionics wiring: Blue Raven primary, RRC3 backup, drogue and main e-match channels"),
           ("rocket_launch.jpg", "UWindsor's rocket leaving the rail at Launch Canada"),
           ("avbay_cad.jpg", "Avionics bay CAD: bulkheads, threaded rods and the electronics sled")],
  "chapters": [
   ("Two of everything that matters", """
<p>Recovery is the part that can't fail. The bay runs dual-deploy recovery, with a drogue parachute and then a main, fired by e-matches and black powder. It has two independent flight computers: a Featherweight Blue Raven as primary and an RRC3 altimeter as backup.</p>
<p>Power is split too, with separate 9 V and 3.3 V sources. A Featherweight GPS tracks the rocket after launch, so it can be found.</p>"""),
   ("The flight", """
<p>It flew to 10,000 ft at Launch Canada and was recovered with minimal damage, fully functional. The team placed 14th and earned the Boy Scout Award.</p>"""),
  ],
  "built": "Featherweight Blue Raven, RRC3, Featherweight GPS, e-matches, CAD",
  "links": [],
 },
 {
  "slug": "vision-pipeline", "group": "robotics", "back": ("index.html#vision", "Monocular vision on the main page"),
  "title": "Monocular 3D Vision Pipeline", "kicker": "Vision and FPGA acceleration · 2026",
  "deck": "One ordinary camera, no LiDAR and no stereo pair: depth for every pixel, the path the camera took, and a 3D point cloud in metres. Then the depth network shrunk to INT8 and turned into RTL.",
  "facts": [("Role", "Depth, pose and point cloud pipeline; INT8 quantization and RTL generation; camera and board bring-up"),
            ("When", "April – August 2026"),
            ("Built with", "Depth Anything 3, FastDepth, TensorRT, PyTorch, Brevitas, QONNX, cgra4ml, Yosys, OpenCV, SVO 2.0, AMD Kria KV260, AR1335 MIPI camera, GStreamer, C++, Python")],
  "nums": [("92x", "fewer parameters: 350M to 3.8M"), ("4x", "smaller weights at INT8"), ("4.6x", "depth-scale error removed")],
  "figs": [("pointcloud.jpg", "The point cloud: 15,792 points rebuilt from a single camera frame, coloured by depth"),
           ("depth_input_matched.jpg", "The input: one frame from a moving phone camera"),
           ("depth_magma.jpg", "Metric depth for every pixel, near in orange and far in purple"),
           ("calib_1.jpg", "Checkerboard calibration, used when the lens or stabilisation changes the focal length")],
  "chapters": [
   ("Depth from one camera", """
<p>A single image has no depth in it, only hints: texture getting finer, edges converging, things blocking other things. A metric depth network reads those hints and gives every pixel a distance in metres, not just a near-to-far ordering. Robots need metres, or they can't tell a wall at 1 m from one at 3 m.</p>
<p>Turning a depth map into points needs the camera's focal length in pixels. From a phone's spec sheet that is f<sub>px</sub> = f<sub>35</sub> × width / 36. Each pixel then goes back out along its own ray: X = (u − c<sub>x</sub>) × Z / f<sub>x</sub>, and the same for Y.</p>
<p>Electronic stabilisation quietly crops the sensor, which narrows the view and makes the true focal length longer than the spec. When that happens, a checkerboard calibration overrides the number. The web front end carries presets for over 100 phones, so most people never need to calibrate.</p>"""),
   ("Where the camera went", """
<p>One frame gives one cloud. To map a room, every frame has to know where the camera was. Feature points are tracked from frame to frame with Lucas-Kanade optical flow, and the essential matrix between frames gives the rotation and translation.</p>
<p>RANSAC throws out points that don't agree with the majority, so a person walking through the shot doesn't drag the camera estimate with them. Small errors still add up over thousands of frames, so when the camera sees a place again, a loop closure spreads the accumulated error back along the whole path.</p>
<p>Points that float on their own, away from any surface, are removed statistically before the cloud is saved.</p>"""),
   ("A network small enough for hardware", """
<p>The first depth model was a 350-million-parameter transformer: accurate, and far too big for a small FPGA. I replaced it with FastDepth, a 3.8-million-parameter CNN, 92 times fewer parameters.</p>
<p>The smaller network's depth came out 4.6 times off in scale. It had been trained on a camera with a different focal length, and depth from one image scales with focal length. Rescaling its output by the ratio of the two focal lengths removed the error.</p>
<p>For the GPU version, the depth model is compiled into a TensorRT engine at FP16, which runs without the original research code.</p>"""),
   ("From weights to RTL", """
<p>Quantizing FastDepth to INT8 with Brevitas cut weight storage by 4x. I exported it as QONNX, generated RTL from it with cgra4ml, and synthesized that with Yosys.</p>
<p>The netlist had 162,188 discrete flip-flops, 35% of 461,920 cells, and zero memories. The buffers had been written in a way synthesis could only build from registers. I rewrote them as synchronous-read memories, which map onto block RAM, and that made a UMC 22 nm gate-equivalent estimate possible.</p>"""),
   ("On the board", """
<p>The target was an AMD Kria KV260 with a 13 MP AR1335 camera over MIPI, brought up through GStreamer.</p>
<p>The camera delivers NV12 frames: a full-resolution brightness plane followed by colour at quarter resolution. The tracker only needs brightness, and the depth network needs colour, so I wrote a C++ buffer fork. The brightness plane, two thirds of every buffer, goes to the CPU tracker (SVO 2.0), and RGB goes to the FPGA for depth.</p>"""),
  ],
  "built": "Depth Anything 3, FastDepth, TensorRT, PyTorch, Brevitas, QONNX, cgra4ml, Yosys, OpenCV, SVO 2.0, C++, GStreamer, Python, Flask, Three.js",
  "links": [("Source on GitHub", GH + "/Vision_Pipeline")],
 },
 {
  "slug": "routescout", "group": "robotics", "back": ("index.html#projects", "All projects"),
  "title": "RouteScout Rover", "kicker": "Robotics · McHacks 13 · January 2026",
  "deck": "Road inspection in miniature: a rover that maps with LiDAR and pins potholes onto the live map, built in 24 hours.",
  "facts": [("Team", "Four of us, 24 hours at McGill, none with practical SLAM, ROS 2 or LiDAR experience"),
            ("Role", "Hardware communication across all three tiers, drive and odometry, vision, networking"),
            ("Built with", "ESP32, Raspberry Pi, ROS 2, micro-ROS, SLAM Toolbox, RPLIDAR, YOLOv4-Tiny, OpenCV, Flask, React")],
  "nums": [("24 h", "team of four"), ("50 Hz", "odometry"), ("3 tiers", "ESP32 · Pi · laptop")],
  "figs": [("rover_side.jpg", "The rover: Raspberry Pi, ESP32 and LiDAR on one chassis"),
           ("rover_dashboard.jpg", "The console: live SLAM map, teleop and logged potholes"),
           ("rover_architecture.jpg", "System architecture: ESP32 firmware, Raspberry Pi with ROS 2, laptop LAN server"),
           ("rover_slam_map.jpg", "The SLAM map streamed to the frontend")],
  "chapters": [
   ("No GPS indoors", """
<p>The idea was passive road inspection: a rover spots potholes with a camera, tags each one with its position on a live map, and streams them to a dashboard. Indoors, GPS was useless, so position had to come from LiDAR SLAM, wheel odometry and the IMU instead.</p>
<p>I laid out the three tiers: ESP32 firmware for the motors and sensors, a Raspberry Pi running ROS 2, SLAM and vision, and a laptop on the LAN serving the Flask backend and React dashboard.</p>"""),
   ("Driving straight", """
<p>The skid-steer base takes velocity commands, which I convert to left and right track speeds using the track width. Odometry fuses IMU yaw so the heading survives wheel slip in turns, published at 50 Hz.</p>
<p>Then the rover drifted sideways while driving "straight". The chassis was light and the wheel alignment imperfect, and wheel encoders can't see that. A yaw-hold PID on the IMU heading adds a small correction whenever the command is mostly forward. The path straightened, and the SLAM map got noticeably more consistent.</p>"""),
   ("The detector that lived in the past", """
<p>YOLOv4-Tiny through OpenCV's DNN module ran seconds behind the live camera. Frames were queuing up while the model was busy. A background capture thread that keeps only the latest frame removed the lag.</p>
<p>A 0.7 confidence floor and rejection of oversized boxes cut the false positives, and a centroid tracker logs each pothole exactly once as it crosses an exit line near the bottom of the frame.</p>"""),
   ("The network that wouldn't talk", """
<p>On campus Wi-Fi, the Pi, the laptop and the robot couldn't reliably find each other. ROS 2 discovery depends on UDP multicast, and the network was blocking it. I flashed a router with OpenWRT to make our own LAN with stable addresses, and discovery worked every time after that.</p>"""),
  ],
  "built": "ESP32, Raspberry Pi, ROS 2, micro-ROS, SLAM Toolbox, RPLIDAR, YOLOv4-Tiny, OpenCV, Flask, React",
  "links": [("Devpost", "https://devpost.com/software/the-holeymoley-routescout")],
 },
 {
  "slug": "fire-rover", "group": "robotics", "back": ("index.html#projects", "All projects"),
  "title": "SMAZ Rover · Autonomous Fire Extinguisher", "kicker": "Robotics · MakeUofT 2026 · February 2026",
  "deck": "A rover that confirms a flame with its own camera, drives to it and triggers suppression, until its motors kept rebooting its computer.",
  "facts": [("Team", "Two of us, at MakeUofT"),
            ("Built with", "Raspberry Pi 4B, Arduino, L298N, Raspberry Pi Camera, YOLOv4-tiny, CAD")],
  "nums": [("6S2P", "~45 Wh battery pack"), ("3", "isolated power domains"), ("~35 W", "peak load budget")],
  "figs": [("fire_rover.jpg", "The rover: battery pack, Arduino and motor driver on the chassis"),
           ("fire_detect.jpg", "YOLOv4-tiny flagging a flame on the Raspberry Pi"),
           ("fire_bench.jpg", "Bench bring-up: battery packs, drivers and motors"),
           ("fire_cad_chassis.jpg", "Chassis CAD")],
  "chapters": [
   ("Sizing the power", """
<p>The load budget came first: a Raspberry Pi 4B at its rated 15 W, plus four drive motors at about 1 A stall each, for about 35 W at peak. The main pack is 12 AA cells in 6S2P: six in series for 9 V, and two parallel strings for roughly 5000 mAh, about 45 Wh.</p>"""),
   ("The computer that kept rebooting", """
<p>With the Pi and the motors on one 5 V rail, every motor start dragged the rail low enough to trigger undervoltage warnings and reboot the Pi.</p>
<p>I split the design into three isolated power domains: a 5 V rail just for the Pi, a separate 5 V rail for the four motors, and a standalone 9 V battery stepped down through a buck converter for the Arduino. After that, starting the motors no longer reset the computer.</p>"""),
   ("Seeing the fire", """
<p>The L298N dual H-bridge is rated 2 A per channel, so two motors per channel keeps the stall current inside the rating. YOLOv4-tiny at 416 × 416 runs on the Pi, confirms a flame, and sends the actuation trigger to the Arduino over serial.</p>"""),
  ],
  "built": "Raspberry Pi 4B, Arduino, L298N, Raspberry Pi Camera, YOLOv4-tiny, CAD",
  "links": [("Devpost", "https://devpost.com/software/fireguard-rover")],
 },
 {
  "slug": "fertilizer-dispenser", "group": "robotics", "back": ("index.html#projects", "All projects"),
  "title": "Autonomous Fertilizer Dispenser", "kicker": "Embedded · April 2025",
  "deck": "An Arduino car that runs an obstacle course and dispenses from a 3D-printed trailer, and the phantom obstacles that kept stopping it.",
  "facts": [("Built with", "Arduino Uno, C, L298N, an NMOS driver, ultrasonic and IR sensors, AutoCAD, 3D printing")],
  "nums": [("5", "motors, 4 drive and 1 dispenser"), ("3", "readings to confirm an obstacle"), ("20 cm", "stop threshold")],
  "figs": [("fert_car.jpg", "The car with its fertilizer-dispensing trailer"),
           ("fert_circuit.jpg", "Dispensing circuit: Arduino PWM through an NMOS low-side driver"),
           ("fert_cad.jpg", "Trailer CAD: houses the driver and the dispensing wheel"),
           ("fert_wiring.jpg", "The wiring harness on the trailer")],
  "chapters": [
   ("Five motors, two drivers", """
<p>Four drive motors run through an L298N, two per channel inside its 2 A rating. The dispenser runs through a custom NMOS low-side driver. All of them are speed-controlled by PWM.</p>
<p>A flyback diode across the dispensing motor clamps the inductive spike when the NMOS switches off, so the transistor never sees it. I mapped the Uno's 14 digital lines, keeping the PWM pins for the L298N enables and the NMOS gate, and built the harness to both drivers.</p>"""),
   ("Phantom obstacles", """
<p>The car stopped at random, with nothing in front of it. The control loop polls one ultrasonic and two IR sensors, and a single spurious ultrasonic echo was reading as a close obstacle.</p>
<p>It now stops only after three consecutive readings under 20 cm, then steers away using the IR sensors. The false stops ended.</p>"""),
  ],
  "built": "Arduino Uno, C, L298N, NMOS low-side driver, ultrasonic and IR sensors, AutoCAD, 3D printing",
  "links": [],
 },
 {
  "slug": "resume-pipeline", "group": "", "back": ("index.html#projects", "All projects"),
  "title": "LLM Resume Generation Pipeline", "kicker": "Software · October 2026",
  "deck": "A headless pipeline that turns a job listing into a compiled one-page LaTeX resume, and a compiler that sometimes waited forever.",
  "facts": [("Built with", "Python, PowerShell, the Anthropic Claude API, LaTeX, regular expressions")],
  "nums": [("3", "API stages"), ("8", "required fields in every brief"), ("120 s", "compile timeout, never a hang")],
  "diagram": "llm",
  "chapters": [
   ("Three stages", """
<p>The pipeline calls the Claude API in three stages: role analysis, resume generation and metadata extraction. Role analysis turns a listing into a JSON brief that is checked against 8 required fields before it goes any further, with a fallback so a bad brief never stops a run.</p>"""),
   ("Text that broke the compiler", """
<p>Early outputs failed to compile because the generated text had unescaped LaTeX special characters in it. I fixed it at the source, with prompt rules that ban them, a 27-line page budget and a 103-character limit per line, so every resume lands on one page.</p>"""),
   ("The compiler that waited forever", """
<p>Sometimes pdflatex simply never finished. MiKTeX was waiting on a package-install prompt that a background job can't see. Running the compiler with stdin closed and a 120 s timeout means a bad compile now fails fast instead of hanging forever.</p>
<p>A regex router cleans up company names and files each PDF, its LaTeX source, the listing and the brief into an archive by company and requisition.</p>"""),
  ],
  "built": "Python, PowerShell, Anthropic Claude API, LaTeX (MiKTeX), regular expressions",
  "links": [],
 },
]

# which case study each project row and section links to (by title on the main page)
BY_TITLE = {c["title"]: c["slug"] for c in CASES}
