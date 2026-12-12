/* The skills keyboard on Home: 24 keys, one row per group, in the page's own palette.
   Hover, tap, focus or type to press a key; the text beside the board says where that skill was used.
   Everything is modelled here (no 3D files). Brand legends are Simple Icons paths (CC0), the rest are drawn for this board.
   Three.js is shared with interstellar-demo.js, loads when the section comes near, and frames are only drawn while something moves. */
(function(){
'use strict';
if(document.body.dataset.page!=='home')return;
const sec=document.querySelector('#keys');if(!sec)return;
const KEYS=[
 {"n": "Verilog", "g": "rtl", "i": {"s": "M1.500 17H6V7h6v10h6V7h4.500"}, "d": "The Interstellar flight computer, from the byte coming in over serial to the pixel on the cockpit screen."},
 {"n": "SystemVerilog", "g": "rtl", "i": {"t": "SV"}, "d": "My pipelined CPU and the INT8 accelerator, testbenches included."},
 {"n": "Intel Quartus", "g": "rtl", "i": {"f": "M20.42 7.345v9.18h1.651v-9.18zM0 7.475v1.737h1.737V7.474zm9.78.352v6.053c0 .513.044.945.13 1.292.087.34.235.618.44.828.203.21.475.359.803.451.334.093.754.136 1.255.136h.216v-1.533c-.24 0-.445-.012-.593-.037a.672.672 0 0 1-.39-.173.693.693 0 0 1-.173-.377 4.002 4.002 0 0 1-.037-.606v-2.182h1.193v-1.416h-1.193V7.827zm-3.505 2.312c-.396 0-.76.08-1.082.241-.327.161-.6.384-.822.668l-.087.117v-.902H2.658v6.256h1.639v-3.214c.018-.588.16-1.02.433-1.299.29-.297.642-.445 1.044-.445.476 0 .841.149 1.082.433.235.284.359.686.359 1.2v3.324h1.663V12.97c.006-.89-.229-1.595-.686-2.09-.458-.495-1.1-.742-1.917-.742zm10.065.006a3.252 3.252 0 0 0-2.306.946c-.29.29-.525.637-.692 1.033a3.145 3.145 0 0 0-.254 1.273c0 .452.08.878.241 1.274.161.395.39.742.674 1.032.284.29.637.526 1.045.693.408.173.86.26 1.342.26 1.397 0 2.262-.637 2.782-1.23l-1.187-.904c-.248.297-.841.699-1.583.699-.464 0-.847-.105-1.138-.321a1.588 1.588 0 0 1-.593-.872l-.019-.056h4.915v-.587c0-.451-.08-.872-.235-1.267a3.393 3.393 0 0 0-.661-1.033 3.013 3.013 0 0 0-1.02-.692 3.345 3.345 0 0 0-1.311-.248zm-16.297.118v6.256h1.651v-6.256zm16.278 1.286c1.132 0 1.664.797 1.664 1.255l-3.32.006c0-.458.525-1.255 1.656-1.261zm7.073 3.814a.606.606 0 0 0-.606.606.606.606 0 0 0 .606.606.606.606 0 0 0 .606-.606.606.606 0 0 0-.606-.606zm-.008.105a.5.5 0 0 1 .002 0 .5.5 0 0 1 .5.501.5.5 0 0 1-.5.5.5.5 0 0 1-.5-.5.5.5 0 0 1 .498-.5zm-.233.155v.699h.13v-.285h.093l.173.285h.136l-.18-.297a.191.191 0 0 0 .118-.056c.03-.03.05-.074.05-.136 0-.068-.02-.117-.063-.154-.037-.038-.105-.056-.185-.056zm.13.099h.154c.019 0 .037.006.056.012a.064.064 0 0 1 .037.031c.013.013.012.031.012.056a.124.124 0 0 1-.012.055.164.164 0 0 1-.037.031c-.019.006-.037.013-.056.013h-.154Z", "k": 1.12}, "d": "Placement, timing and the fitted netlist. Interstellar runs at 50 MHz and closes at 54.09."},
 {"n": "Verilator", "g": "rtl", "i": {"s": "M3 4h18v16H3zM7.5 12.2l3.2 3.2 6-6.6"}, "d": "Lint with every warning switched on, before any testbench gets to run."},
 {"n": "GTKWave", "g": "rtl", "i": {"s": "M2 10V4h6v6h7V4h7M2 20v-5.500h4V20h6v-5.500h4V20h6"}, "d": "Where I go looking when a signal turns up one clock late."},
 {"n": "Yosys", "g": "rtl", "i": {"s": "M3 7h4M3 17h4M7 4h4a8 8 0 0 1 0 16H7zM19 12h3"}, "d": "Synthesized the depth network, and showed me 162,188 flip-flops that belonged in block RAM."},
 {"n": "Terasic DE10-Lite", "g": "board", "i": {"s": "M6 6h12v12H6zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"}, "d": "The MAX 10 board that flies Interstellar. Flip a switch and it loses a register, then carries on."},
 {"n": "AMD Kria KV260", "g": "board", "i": {"f": "M18.324 9.137l1.559 1.56h2.556v2.557L24 14.814V9.137zM2 9.52l-2 4.96h1.309l.37-.982H3.9l.408.982h1.338L3.432 9.52zm4.209 0v4.955h1.238v-3.092l1.338 1.562h.188l1.338-1.556v3.091h1.238V9.52H10.47l-1.592 1.845L7.287 9.52zm6.283 0v4.96h2.057c1.979 0 2.88-1.046 2.88-2.472 0-1.36-.937-2.488-2.747-2.488zm1.237.91h.792c1.17 0 1.63.711 1.63 1.57 0 .728-.372 1.572-1.616 1.572h-.806zm-10.985.273l.791 1.932H2.008zm17.137.307l-1.604 1.603v2.25h2.246l1.604-1.607h-2.246z", "k": 1.12}, "d": "Brought up with a 13 MP MIPI camera, one buffer feeding both the CPU and the FPGA."},
 {"n": "ESP32", "g": "board", "i": {"f": "M12.926 19.324a7.6 7.6 0 00-2.983-6.754 7.44 7.44 0 00-3.828-1.554.697.697 0 01-.606-.731.674.674 0 01.743-.617 8.97 8.97 0 018 9.805 7.828 7.828 0 01-.298 1.542l1.989.56a11.039 11.039 0 001.714-.651 12.159 12.159 0 00.217-2.343A12.57 12.57 0 007.212 6.171a5.53 5.53 0 00-2 0 4.354 4.354 0 00-2.16 1.337 4.274 4.274 0 001.909 6.856 9.896 9.896 0 001.074.195 4.011 4.011 0 013.337 3.954 3.965 3.965 0 01-.64 2.16l1.371.88a10.182 10.182 0 002.057.342 7.52 7.52 0 00.754-2.628m.16 4.73A13.073 13.073 0 01.001 10.983 12.982 12.982 0 013.83 1.737l.743.697a12.067 12.067 0 000 17.141 12.067 12.067 0 0017.141 0l.697.697a12.97 12.97 0 01-9.336 3.726M24 10.993A10.993 10.993 0 0012.949 0c-.389 0-.766 0-1.143.057l-.252.732a18.912 18.912 0 0111.588 11.576l.731-.263c0-.366.069-.732.069-1.143m-1.269 5.165A17.53 17.53 0 007.818 1.27a11.119 11.119 0 00-2.457 1.77v1.635A13.919 13.919 0 0119.268 18.57h1.634a11.713 11.713 0 001.771-2.446M7.92 17.884a1.691 1.691 0 11-1.69-1.691 1.691 1.691 0 011.69 1.691"}, "d": "The serial bridge on Interstellar, the Bluetooth insole in the gait study, the firmware on a rover."},
 {"n": "Raspberry Pi", "g": "board", "i": {"f": "m19.8955 10.8961-.1726-.3028c.0068-2.1746-1.0022-3.061-2.1788-3.7348.356-.0938.7237-.1711.8245-.6182.6118-.1566.7397-.4398.8011-.7398.16-.1066.6955-.4061.6394-.9211.2998-.2069.4669-.4725.3819-.8487.3222-.3515.407-.6419.2702-.9096.3868-.4805.2152-.7295.05-.9817.2897-.5254.0341-1.0887-.7758-.9944-.3221-.4733-1.0244-.3659-1.133-.3637-.1215-.1519-.2819-.2821-.7755-.219-.3197-.2851-.6771-.2364-1.0458-.0964-.4378-.3403-.7275-.0675-1.0584.0356-.53-.1706-.6513.0631-.9117.1583-.5781-.1203-.7538.1416-1.0309.4182l-.3224-.0063c-.8719.5061-1.305 1.5366-1.4585 2.0664-.1536-.5299-.5858-1.5604-1.4575-2.0664l-.3223.0063C9.942.5014 9.7663.2394 9.1883.3597 8.9279.2646 8.807.0309 8.2766.2015c-.2172-.0677-.417-.2084-.6522-.2012l.0004.0002C7.5017.0041 7.369.049 7.2185.166c-.3688-.1401-.7262-.1887-1.0459.0964-.4936-.0631-.654.0671-.7756.219C5.2887.4791 4.5862.3717 4.264.845c-.8096-.0943-1.0655.4691-.7756.9944-.1653.2521-.3366.5013.05.9819-.1367.2677-.0519.5581.2703.9096-.085.3763.0822.6418.3819.8487-.0561.515.4795.8144.6394.9211.0614.3001.1894.5832.8011.7398.1008.4472.4685.5244.8245.6183-1.1766.6737-2.1856 1.56-2.1788 3.7348l-.1724.3028c-1.3491.8082-2.5629 3.4056-.6648 5.5167.124.6609.3319 1.1355.5171 1.6609.2769 2.117 2.0841 3.1082 2.5608 3.2255.6984.524 1.4423 1.0212 2.449 1.3696.949.964 1.977 1.3314 3.0107 1.3308.0152 0 .0306.0002.0457 0 1.0337.0006 2.0618-.3668 3.0107-1.3308 1.0067-.3483 1.7506-.8456 2.4491-1.3696.4766-.1173 2.2838-1.1085 2.5607-3.2255.1851-.5253.3931-1 .517-1.6609 1.8981-2.1113.6843-4.7089-.6649-5.517zm-1.0386-.3715c-.0704.8759-4.6354-3.0504-3.8472-3.1808 2.1391-.3558 3.9191.896 3.8472 3.1808zm-2.0155 4.3649c-1.1481.7409-2.8025.2626-3.6953-1.0681-.8928-1.3306-.6858-3.0101.4623-3.7509 1.1481-.7409 2.8025-.2627 3.6953 1.068.8927 1.3307.6858 3.0101-.4623 3.751zM13.6591 1.3721c.0396.1967.0843.321.1354.3577.2537-.272.4611-.5506.7878-.8123.0011.1537-.0776.3205.1169.4425.1752-.2356.4119-.4459.7263-.6244-.1514.2611-.026.3404.0554.4486.24-.2059.4681-.4144.9109-.5759-.121.1474-.2902.2914-.1108.4607.2473-.1544.496-.3086 1.0833-.4183-.1323.1475-.4059.295-.2401.4426.3104-.1186.6539-.2047 1.034-.2546-.182.1496-.3337.2963-.1846.4122.3323-.1022.7899-.2398 1.2372-.1212l-.2832.2849c-.0314.0382.6623.0297 1.1202.0364-.167.2321-.3375.4562-.437.8548.0454.0459.2723.0204.4862 0-.2194.4618-.6004.5783-.6893.776.134.1015.32.075.5232.006-.158.3254-.4892.5484-.7509.8123.0662.047.1818.075.4555.0425-.2418.257-.5339.492-.8802.7032.0614.0708.2722.0681.4678.0727-.3136.3069-.7173.466-1.0955.6668.1885.1288.3234.0988.4678.097-.2676.2198-.7225.3342-1.1448.4668.0803.1249.1607.1589.3324.194-.447.2473-1.0873.1343-1.2679.2607.0435.1243.1665.2053.3139.2728-.7197.0418-2.6879-.0262-3.0652-1.5156.7367-.8094 2.0813-1.7593 4.394-2.934-1.7994.6022-3.4229 1.405-4.7817 2.5096-1.5978-.7436-.4965-2.6197.283-3.3645zm-1.6126 5.3718c1.1329-.0123 2.5356.8325 2.53 1.6286-.005.7027-.9851 1.2715-2.5213 1.2607-1.5043-.0177-2.5172-.7148-2.5137-1.3957.003-.5603 1.2282-1.5263 2.505-1.4936zm-5.7646-.6006c.1717-.0351.252-.0692.3323-.194-.4223-.1327-.8772-.247-1.1448-.4668.1444.0018.2792.0318.4678-.097-.3783-.2008-.782-.3599-1.0956-.6668.1955-.0048.4064-.002.4677-.0728-.3462-.2113-.6383-.4463-.8801-.7033.2738.0325.3893.0045.4555-.0425-.2617-.264-.593-.487-.7509-.8123.2032.069.3892.0954.5232-.006-.089-.1977-.47-.3142-.6894-.776.214.0204.4409.0459.4863 0-.0994-.3985-.2698-.6226-.4369-.8547.4579-.0067 1.1516.0018 1.1202-.0364l-.2831-.2849c.4472-.1186.9049.019 1.2371.1213.1492-.1159-.0026-.2626-.1847-.4123.3801.05.7236.1361 1.034.2547.1659-.1476-.1076-.2951-.24-.4426.5872.1097.8361.2639 1.0833.4183.1794-.1694.0103-.3133-.1108-.4607.4428.1615.6709.37.911.5759.0814-.1082.2068-.1875.0554-.4486.3143.1785.5511.3888.7263.6244.1945-.122.1159-.2888.1169-.4426.3267.2618.534.5404.7879.8124.0511-.0366.0959-.161.1354-.3577.7794.7448 1.8807 2.6208.2831 3.3646-1.3589-1.1039-2.9817-1.9064-4.78-2.5086 2.3115 1.174 3.6556 2.1239 4.392 2.9328-.3773 1.4895-2.3455 1.5575-3.0651 1.5157.1473-.0676.2703-.1485.3139-.2728-.1806-.1264-.8209-.0134-1.2679-.2607zm2.8175 1.1334c.7881.1304-3.7769 4.0567-3.8472 3.1809-.0719-2.2846 1.7079-3.5367 3.8472-3.1809zm-4.847 8.7567c-1.1094-.8789-1.4668-3.4529.5901-4.6097 1.2394-.3273.4184 5.051-.5901 4.6097zm4.2656 4.5989c-.6257.3719-2.1452.2187-3.2252-1.3095-.7283-1.2823-.6345-2.5872-.123-2.9705.7648-.4589 1.9464.1609 2.8559 1.2003.7923.9405 1.1536 2.5927.4923 3.0797zm-1.2415-5.6086c-1.1481-.7409-1.3551-2.4203-.4623-3.7511.8928-1.3307 2.5472-1.8089 3.6952-1.068 1.1481.7409 1.3551 2.4203.4623 3.7509-.8926 1.3308-2.5471 1.809-3.6952 1.0682zm4.7948 8.2279c-1.3763.0584-2.7258-1.1105-2.7081-1.5157-.0206-.594 1.6758-1.0578 2.782-1.0306 1.1131-.0479 2.6068.3531 2.6097.8851.0184.5166-1.3547 1.6838-2.6836 1.6612zm2.7584-5.8578c.0081 1.3899-1.226 2.5225-2.7562 2.5299-1.5302.0073-2.7773-1.1135-2.7854-2.5033v-.0265c-.008-1.3899 1.2259-2.5226 2.7562-2.5299 1.5302-.0073 2.7773 1.1134 2.7853 2.5033a.7794.7794 0 0 1 .0001.0265zm3.855 2.0029c-1.186 1.6208-2.7916 1.684-3.3896 1.2325-.6255-.5811-.148-2.3854.7094-3.3747v-.0003c.9812-1.0912 2.0302-1.8037 2.7609-1.2469.4919.4828.7805 2.3008-.0807 3.3894zm1.0724-3.4301c-1.0086.4413-1.8298-4.9372-.5901-4.61 2.0568 1.1569 1.6994 3.731.5901 4.61zm-.0256-8.3279h.2985v-.5304h.2986c.1502 0 .2053.0624.2262.2052.0152.1088.0113.2395.0477.3253h.2984c-.0533-.0763-.0515-.2358-.0571-.3213-.0097-.1373-.0513-.2796-.1977-.3176v-.0037c.1502-.061.2149-.1807.2149-.341 0-.2048-.1539-.3738-.3974-.3738h-.732v1.3573zm.2985-1.1255h.3269c.1333 0 .2054.0573.2054.188 0 .1369-.0721.1942-.2054.1942H20.03v-.3822zm-1.0337.4633c0 .7009.5682 1.2694 1.2695 1.2694s1.2695-.5684 1.2695-1.2694c0-.7013-.5683-1.2697-1.2695-1.2697-.7013 0-1.2695.5684-1.2695 1.2697zm2.3275 0c0 .5845-.4737 1.058-1.058 1.058s-1.058-.4735-1.058-1.058c0-.5849.4737-1.058 1.058-1.058s1.058.4731 1.058 1.058z"}, "d": "Carried the mapping on one rover and spotted fires from another."},
 {"n": "SPI and I2C", "g": "board", "i": {"t": "I²C"}, "d": "Drivers for the race car's sensors, plus an afternoon on the scope with some very slow rising edges."},
 {"n": "LTspice", "g": "board", "i": {"s": "M2 12c2.5-9 5-9 7.500 0s5 9 7.500 0 3.500-6 5-6"}, "d": "Three amplifier stages, and one transistor that had quietly slipped into triode."},
 {"n": "Embedded C", "g": "soft", "i": {"f": "M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z"}, "d": "Sensor drivers on the race car and the bare-metal driver that wakes my accelerator."},
 {"n": "C++", "g": "soft", "i": {"f": "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z"}, "d": "Real-time control on the race car, and the buffer fork behind the depth camera."},
 {"n": "Python", "g": "soft", "i": {"f": "M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z"}, "d": "Orbit maths, the Interstellar backend and 30 simulated tracks for the race car to get wrong safely."},
 {"n": "RISC-V", "g": "soft", "i": {"f": "M6.94945.05132h16.9479v6.2099l-10.42482 14.7424-.52374.73429-5.7888-6.84154c4.10309-.73955 6.2099-3.89648 6.2099-7.37054 0-3.47539-2.10681-7.0534-6.42044-7.4745zM1.47516 13.42121l8.73912 10.52747H0V3.4188h5.47428c2.94506 0 4.42154 1.9989 4.42154 4.10703 0 2.1068-1.47648 4.20967-4.42154 4.20967H1.47516v1.6857zm14.0693 10.52747H24V12.1566l-7.68505 10.73802-.77048 1.05406z"}, "d": "A small soft core hands matrices to my accelerator and sleeps until the answer is ready."},
 {"n": "Linux", "g": "soft", "i": {"f": "M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z"}, "d": "The race car's control software starts at boot and gets back up after a crash. The software kind."},
 {"n": "Git", "g": "soft", "i": {"f": "M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187"}, "d": "Nothing reaches main on the race car until 14 hardware tests agree."},
 {"n": "ROS 2", "g": "vision", "i": {"f": "M2.807 0C1.353 0 .173 1.22.173 2.722c0 1.504 1.18 2.723 2.634 2.723 1.455 0 2.635-1.22 2.635-2.723S4.262 0 2.807 0zM12 0c-1.455 0-2.634 1.22-2.634 2.722 0 1.504 1.18 2.723 2.634 2.723 1.455 0 2.634-1.22 2.634-2.723S13.454 0 12 0zm9.193 0c-1.455 0-2.635 1.22-2.635 2.722 0 1.504 1.18 2.723 2.635 2.723 1.455 0 2.634-1.22 2.634-2.723S22.647 0 21.193 0zM2.807 9.277C1.353 9.277.173 10.497.173 12s1.18 2.722 2.634 2.722c1.455 0 2.635-1.219 2.635-2.722 0-1.504-1.18-2.723-2.635-2.723zm9.193 0c-1.455 0-2.634 1.22-2.634 2.723s1.18 2.722 2.634 2.722c1.455 0 2.634-1.219 2.634-2.722 0-1.504-1.18-2.723-2.634-2.723zm9.193 0c-1.455 0-2.635 1.22-2.635 2.723s1.18 2.722 2.635 2.722c1.455 0 2.634-1.219 2.634-2.722 0-1.504-1.18-2.723-2.634-2.723zM2.807 18.555c-1.454 0-2.634 1.22-2.634 2.722C.173 22.781 1.353 24 2.807 24c1.455 0 2.635-1.22 2.635-2.723s-1.18-2.722-2.635-2.722zm9.193 0c-1.455 0-2.634 1.22-2.634 2.722C9.366 22.781 10.546 24 12 24c1.455 0 2.634-1.22 2.634-2.723s-1.18-2.722-2.634-2.722zm9.193 0c-1.455 0-2.635 1.22-2.635 2.722 0 1.504 1.18 2.723 2.635 2.723 1.455 0 2.634-1.22 2.634-2.723s-1.18-2.722-2.634-2.722z"}, "d": "Learned in 24 hours at McGill, with a rover that had to map a room by the end of it."},
 {"n": "OpenCV", "g": "vision", "i": {"f": "M11.8992.8525C8.735.8525 6.17 3.4175 6.17 6.5817c0 2.102 1.1321 3.9398 2.8198 4.9366l1.6412-2.7849c.0411-.0699.0176-.1593-.0495-.2048-.6233-.4227-1.0328-1.137-1.0328-1.947 0-1.298 1.0524-2.3504 2.3505-2.3504 1.2981 0 2.3505 1.0524 2.3505 2.3505 0 .8098-.4095 1.5242-1.0328 1.947-.0671.0454-.0907.1348-.0495.2047l1.6414 2.785c1.6878-.9969 2.8199-2.8346 2.8199-4.9367 0-3.1642-2.5653-5.7292-5.7295-5.7292zm-6.17 10.8366C2.565 11.6891 0 14.2541 0 17.4183c0 3.1642 2.565 5.7292 5.7292 5.7292 3.1798 0 5.8074-2.6995 5.7275-5.8762H8.2313c-.0847 0-.1513.0717-.1519.1564-.0082 1.266-1.0644 2.3411-2.3502 2.3411-1.2981 0-2.3505-1.0524-2.3505-2.3505 0-1.2982 1.0524-2.3505 2.3505-2.3505.34 0 .663.0724.9547.2022.0713.0318.1566.0077.1962-.0595l1.6464-2.7935c-.8273-.4636-1.7815-.7279-2.7973-.7279zm15.4424.7614l-1.6366 2.7878c-.041.07-.0172.1594.05.2048.624.4217 1.0348 1.1354 1.0363 1.9452.0022 1.298-1.0483 2.352-2.3465 2.3542-1.298.0023-2.3523-1.0482-2.3545-2.3462-.0015-.8098.4068-1.5248 1.0294-1.9486.067-.0457.0905-.1353.0492-.2051l-1.6464-2.7818c-1.6859.9998-2.8146 2.8394-2.811 4.9415.0056 3.1641 2.575 5.7248 5.7393 5.7192 3.1641-.0054 5.7246-2.575 5.7192-5.7392-.0037-2.1022-1.139-3.938-2.8284-4.9318z"}, "d": "Camera frames for the depth pipeline and the rover. Keeping only the newest one fixed the lag."},
 {"n": "PyTorch", "g": "vision", "i": {"f": "M12.005 0L4.952 7.053a9.865 9.865 0 000 14.022 9.866 9.866 0 0014.022 0c3.984-3.9 3.986-10.205.085-14.023l-1.744 1.743c2.904 2.905 2.904 7.634 0 10.538s-7.634 2.904-10.538 0-2.904-7.634 0-10.538l4.647-4.646.582-.665zm3.568 3.899a1.327 1.327 0 00-1.327 1.327 1.327 1.327 0 001.327 1.328A1.327 1.327 0 0016.9 5.226 1.327 1.327 0 0015.573 3.9z"}, "d": "Depth from a single camera, using a network 92 times smaller than the one it replaced."},
 {"n": "Brevitas", "g": "vision", "i": {"t": "INT8"}, "d": "Squeezed the depth network down to 8 bits so it could become hardware."},
 {"n": "Point clouds", "g": "vision", "i": {"s": "M12 2.500l8.500 4.800v9.400L12 21.500l-8.500-4.800V7.300zM12 12l8.500-4.700M12 12v9.500M12 12L3.500 7.300", "d": [[12, 12], [12, 2.5], [20.5, 7.3], [20.5, 16.7], [12, 21.5], [3.5, 16.7], [3.5, 7.3]]}, "d": "One ordinary video frame, lifted into 3D with real distances."},
 {"n": "XGBoost", "g": "vision", "i": {"s": "M12 5v5M12 10H6v4M12 10h6v4M6 14v4M18 14v4", "d": [[12, 4], [6, 14], [18, 14], [6, 19.5], [18, 19.5]]}, "d": "Told one way of walking from another using 16,000 samples from a shoe."}
];
const GROUPS={rtl:'RTL and verification',board:'Boards and circuits',soft:'Firmware and software',vision:'Robotics and vision'};
const CAP={rtl:['#9c3a24','#f4e9d8'],board:['#a8792a','#1c120b'],soft:['#f0e1c8','#3d2e23'],vision:['#56412f','#f4e9d8']};
const CODES=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN'];
const COLS=6,ROWS=4,PITCH=1.06;
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const box=sec.querySelector('.kb-board'),cv=box.querySelector('canvas'),list=sec.querySelector('.kb-list');
const out={g:sec.querySelector('.kb-g'),n:sec.querySelector('.kb-n'),d:sec.querySelector('.kb-d')};
let cur=0,wake=()=>{};

/* ---------- the same keys as buttons: for the keyboard and screen readers, and shown flat if 3D is unavailable ---------- */
KEYS.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.textContent=k.n;b.dataset.g=k.g;b.tabIndex=i?-1:0;
  b.addEventListener('focus',()=>select(i));b.addEventListener('click',()=>select(i));list.appendChild(b)});
const btns=[...list.children];
list.addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1,ArrowUp:-COLS,ArrowDown:COLS}[e.key];if(!s)return;
  e.preventDefault();const n=cur+s;if(n>=0&&n<KEYS.length)btns[n].focus({preventScroll:true})});
function select(i){
  cur=i;const k=KEYS[i];
  out.g.textContent=GROUPS[k.g];out.n.textContent=k.n;out.d.textContent=k.d;
  btns.forEach((b,j)=>{b.tabIndex=j===i?0:-1;b.setAttribute('aria-pressed',j===i)});wake();
}
select(0);
/* typing on a real keyboard presses the key in the same place */
let inView=false;
new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;if(inView)wake()},{threshold:.25}).observe(box);
addEventListener('keydown',e=>{
  if(!inView||e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  const i=CODES.indexOf(e.code);if(i>=0)select(i)});

/* ---------- 3D ---------- */
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
const near=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;near.disconnect();
  const font=document.fonts?document.fonts.load('600 64px "IBM Plex Sans"').catch(()=>{}):0;
  Promise.all([window.threeCore||(window.threeCore=loadScript(THREE_URL)),font]).then(()=>build(window.THREE)).catch(()=>sec.classList.add('flat'));
},{rootMargin:'700px 0px'});near.observe(box);

const H=.6,TOP=.335,DISH=.045;                       // cap height, half-width of the top face, depth of its dish
const dish=(x,z)=>-DISH*(1-Math.min(1,(x*x+z*z)/(TOP*TOP)));
function capGeometry(THREE){
  const pos=[],idx=[],S=8,N=4*(S+1);
  const ring=(w,r,y)=>{for(let c=0;c<4;c++)for(let s=0;s<=S;s++){const a=(c+s/S)*Math.PI/2,
    sx=c===0||c===3?1:-1,sz=c<2?1:-1,x=sx*(w-r)+Math.cos(a)*r,z=sz*(w-r)+Math.sin(a)*r;pos.push(x,typeof y==='function'?y(x,z):y,z)}};
  ring(.49,.1,0);ring(.485,.1,.02);ring(.43,.12,H*.5);
  const f=.055;for(let k=0;k<=5;k++){const a=k/5*Math.PI/2;ring(TOP+f*Math.cos(a),.15,H-f+f*Math.sin(a))}
  for(const s of [.9,.75,.6,.45,.3,.15])ring(TOP*s,.15*s,(x,z)=>H+dish(x,z));
  const R=pos.length/3/N;pos.push(0,H-DISH,0);
  for(let r=0;r<R-1;r++)for(let i=0;i<N;i++){const a=r*N+i,b=r*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,c,b,b,c,d)}
  for(let i=0;i<N;i++)idx.push((R-1)*N+i,R*N,(R-1)*N+(i+1)%N);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function legendTexture(THREE,icon,col,aniso){
  const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  x.fillStyle=x.strokeStyle=col;
  if(icon.t){x.font=`600 ${({4:96,3:124})[icon.t.length]||140}px "IBM Plex Sans",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(icon.t,n/2,n/2+6)}
  else{const k=n*.8/24*(icon.k||1);x.translate(n/2,n/2);x.scale(k,k);x.translate(-12,-12);
    if(icon.f)x.fill(new Path2D(icon.f));
    if(icon.s){x.lineWidth=1.9;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(icon.s))}
    (icon.d||[]).forEach(p=>{x.beginPath();x.arc(p[0],p[1],2.1,0,7);x.fill()})}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;return t;
}
function build(THREE){
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=THREE.sRGBEncoding;
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const col=h=>new THREE.Color(h).convertSRGBToLinear();
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,1,80),board=new THREE.Group();scene.add(board);
  scene.add(new THREE.HemisphereLight(col('#fffaf2'),col('#a89078'),.5));
  const sun=new THREE.DirectionalLight(col('#fff8ee'),.7);sun.position.set(-5,9,2.5);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});sun.shadow.normalBias=.025;sun.shadow.radius=5;scene.add(sun);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({color:col('#1c120b'),opacity:.2}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.62;floor.receiveShadow=true;scene.add(floor);

  /* case: a rounded frame around a recessed plate */
  const ix=COLS*PITCH/2+.06,iz=ROWS*PITCH/2+.06,wall=.36;
  const rr=(P,w,h,r)=>{P.moveTo(-w+r,-h);P.lineTo(w-r,-h);P.absarc(w-r,-h+r,r,-Math.PI/2,0);P.lineTo(w,h-r);P.absarc(w-r,h-r,r,0,Math.PI/2);P.lineTo(-w+r,h);P.absarc(-w+r,h-r,r,Math.PI/2,Math.PI);P.lineTo(-w,-h+r);P.absarc(-w+r,-h+r,r,Math.PI,Math.PI*1.5);return P};
  const caseM=new THREE.MeshStandardMaterial({color:col('#30231a'),roughness:.62});
  const frameS=rr(new THREE.Shape(),ix+wall,iz+wall,.42);frameS.holes.push(rr(new THREE.Path(),ix,iz,.14));
  const add=(g,m,y)=>{const o=new THREE.Mesh(g,m);o.rotation.x=-Math.PI/2;o.position.y=y;o.castShadow=o.receiveShadow=true;board.add(o);return o};
  add(new THREE.ExtrudeGeometry(frameS,{depth:.72,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:4,curveSegments:14}),caseM,-.5);
  add(new THREE.ExtrudeGeometry(rr(new THREE.Shape(),ix+.05,iz+.05,.14),{depth:.3,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:col('#140d08'),roughness:.9}),-.4);
  /* five lamps on the front edge show the pressed key's number in binary */
  const lamps=[4,3,2,1,0].map((b,i)=>{const m=new THREE.MeshStandardMaterial({color:col('#56412f'),roughness:.4});
    const o=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.03),m);o.position.set(-ix+.35+i*.34,-.1,iz+wall+.065);board.add(o);return{m,b}});
  const lampOn=col('#e9a94a'),lampOff=col('#56412f'),dark=col('#000000');

  const capG=capGeometry(THREE),legG=new THREE.PlaneGeometry(.57,.57,10,10);legG.rotateX(-Math.PI/2);
  {const p=legG.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H+dish(p.getX(i),p.getZ(i))+.006);legG.computeVertexNormals()}
  const hitG=new THREE.BoxGeometry(PITCH,H+.1,PITCH),hitM=new THREE.MeshBasicMaterial(),aniso=R.capabilities.getMaxAnisotropy();
  const hits=[],caps=KEYS.map((k,i)=>{
    const [c,l]=CAP[k.g],g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:col(c),roughness:.48});
    const cap=new THREE.Mesh(capG,m);cap.castShadow=cap.receiveShadow=true;g.add(cap);
    const leg=new THREE.Mesh(legG,new THREE.MeshStandardMaterial({map:legendTexture(THREE,k.i,l,aniso),transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));leg.receiveShadow=true;g.add(leg);
    const x=(i%COLS-(COLS-1)/2)*PITCH,z=(Math.floor(i/COLS)-(ROWS-1)/2)*PITCH;g.position.set(x,REST,z);board.add(g);
    const h=new THREE.Mesh(hitG,hitM);h.visible=false;h.position.set(x,REST+H/2,z);h.userData.i=i;board.add(h);hits.push(h);
    return{g,m,base:col(c),y:reduce?0:1.1,v:0,s:reduce?1:0,at:(i%COLS+Math.floor(i/COLS))*55};
  });

  /* framing: back the camera off until the whole board fits the box */
  const ex=ix+wall+.1,ez=iz+wall+.1,yaw0=()=>box.clientWidth<520?-.42:-.6,corner=new THREE.Vector3();
  const view=new THREE.Vector3(0,.88,.78).normalize();
  function fit(){
    const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
    R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    board.rotation.set(0,yaw0(),0);board.updateMatrixWorld(true);
    for(let d=9;d<60;d+=.25){cam.position.copy(view).multiplyScalar(d);cam.position.z+=.42;cam.lookAt(0,-.05,.42);cam.updateMatrixWorld(true);let ok=true;
      for(const x of [-ex,ex])for(const z of [-ez,ez])for(const y of [-.6,.75]){corner.set(x,y,z).applyMatrix4(board.matrixWorld).project(cam);if(Math.abs(corner.x)>.95||Math.abs(corner.y)>.93)ok=false}
      if(ok)break}
    wake();
  }

  const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let tx=0,ty=0,rx=0,ry=0,down=false,t0=0,last=0,raf=0;
  const pick=e=>{const b=cv.getBoundingClientRect();pt.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(pt,cam);
    const h=ray.intersectObjects(hits)[0];return h?h.object.userData.i:-1};
  hits.forEach(h=>{h.visible=true;h.material.colorWrite=false;h.material.depthWrite=false});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const i=pick(e);cv.style.cursor=i>=0?'pointer':'';
    if(!reduce){tx=pt.x*.09;ty=pt.y*-.05}if(i>=0&&i!==cur)select(i);else wake()});
  cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&pick(e)>=0){down=true;wake()}});
  addEventListener('pointerup',()=>{if(down){down=false;wake()}});
  cv.addEventListener('pointerleave',()=>{tx=ty=0;wake()});
  cv.addEventListener('click',e=>{const i=pick(e);if(i>=0)select(i)});

  function frame(now){
    raf=0;if(!inView&&t0)return;
    if(inView&&!t0)t0=now;
    const dt=Math.min(.032,(now-last)/1000||.016);last=now;let busy=false;
    caps.forEach((c,i)=>{
      if(!reduce&&(!t0||now-t0<c.at)){busy=busy||!!t0;c.g.visible=false;return}
      c.g.visible=true;
      const goal=i===cur?(down?-.34:-.25):0;
      if(reduce){c.y=goal;c.s=1}else{
        for(let n=0;n<2;n++){c.v+=((goal-c.y)*420-c.v*30)*dt/2;c.y+=c.v*dt/2}
        c.s+=(1-c.s)*Math.min(1,dt*14);
        if(Math.abs(goal-c.y)>.001||Math.abs(c.v)>.01||c.s<.998)busy=true;else{c.y=goal;c.v=0;c.s=1}}
      c.g.position.y=REST+c.y;c.g.scale.setScalar(c.s);
    });
    rx+=(tx-rx)*Math.min(1,dt*7);ry+=(ty-ry)*Math.min(1,dt*7);
    if(Math.abs(tx-rx)+Math.abs(ty-ry)>.0008)busy=true;
    board.rotation.set(ry,yaw0()+rx,0);
    lamps.forEach(l=>{const on=(cur+1)>>l.b&1;l.m.color.copy(on?lampOn:lampOff);l.m.emissive.copy(on?lampOn:dark)});
    R.render(scene,cam);
    if(busy)raf=requestAnimationFrame(frame);
  }
  wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  new ResizeObserver(fit).observe(box);fit();
}
const REST=.02;
})();
