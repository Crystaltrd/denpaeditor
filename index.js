const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");
let subdivs = 10;
let minidivs = 5;
let lanes = 4;
let y_offset = 60;
let x_offset = 30;
let chart_height = 340;
let level = {
    "Version": 1,
    "MusicInfoName": "ExampleSong",
    "Level": 1,
    "MusicPath": "example",
    "ScoreOffset": 0,
    "InitBpm": {
        "Tick": 0,
        "Bpm": 120
    },
    "InitTimeSignature": {
        "Tick": 0,
        "Numerator": 4,
        "Denominator": 4
    },
    "BpmChangeEvents": [],
    "TimeSignature": [],
    "PhaseChangeEvents": [],
    "SingleNotes": [],
    "HoldNotes": [],
    "ShiftNotes": [],
    "RushNotes": []
};
let scaler = window.innerWidth;
let chart_width = (scaler * 2) - x_offset * 3;
canvas.width = (scaler * 2) - x_offset;
canvas.height = chart_height + y_offset * 2;
let selected_type = "Single";
let notes_types = new Map([
    ["Single", "#00F"],
    ["Rush", "#FF0"],
    ["Hold", "#F0F"],
    ["Shift", "#F00"]
])
let duration = 60;
let ticks = level.InitBpm.Tick + Math.floor((duration + level.ScoreOffset) * (level.InitBpm.Bpm / 60) * 480);
let ticks_per_minidiv = Math.floor(ticks / (minidivs * subdivs));
let px_per_minidiv = (chart_width / (subdivs * minidivs));
console.log(ticks_per_minidiv);

function drawCanvas() {
    chart_width = (scaler * 2) - x_offset * 3;
    canvas.width = (scaler * 2) - x_offset;
    canvas.height = chart_height + y_offset * 2;
    ticks_per_minidiv = Math.floor(ticks / (minidivs * subdivs));
    px_per_minidiv = (chart_width / (subdivs * minidivs));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = y_offset; i <= chart_height; i += chart_height / lanes) {
        if (ctx.fillStyle === "#000000")
            ctx.fillStyle = "#191d20";
        else
            ctx.fillStyle = "#000000";
        ctx.fillRect(x_offset, i, chart_width, chart_height / lanes);
    }
    ctx.font = "15px serif";
    for (let i = x_offset, n = 0; i <= chart_width + x_offset; i += px_per_minidiv) {
        ctx.beginPath();
        if (n % minidivs === 0) {
            ctx.strokeStyle = "black";
            ctx.fillText((n * ticks_per_minidiv).toString(), i - ctx.measureText((n * ticks_per_minidiv).toString()).width / 2, y_offset);
            ctx.strokeStyle = "#FFF";
        } else
            ctx.strokeStyle = "#3b3f42";
        ctx.moveTo(i, y_offset);
        ctx.lineTo(i, chart_height + y_offset);
        ctx.stroke();
        ctx.closePath();
        n++;
    }
    level.SingleNotes.forEach((x) => {
        add_note(x.Lane, tick_to_minidiv(x.Tick), "Single", 0)
    })
    level.HoldNotes.forEach((x) => {
        add_note(x.Lane, tick_to_minidiv(x.Tick), "Hold", x.Duration)
    })
    level.RushNotes.forEach((x) => {
        console.log(tick_to_minidiv(x.Duration))
        add_note(x.Lane, tick_to_minidiv(x.Tick), "Rush", x.Duration)
    })
    level.ShiftNotes.forEach((x) => {
        console.log(tick_to_minidiv(x.Duration))
        add_note(x.Lane, tick_to_minidiv(x.Tick), "Shift", x.Duration)
    })
}


drawCanvas();

canvas.addEventListener('wheel', (event) => {
    if (event.deltaY > 0 && scaler <= window.innerWidth * 4) {
        subdivs *= 2;
        scaler *= 2;
    } else {
        if (subdivs > 1 && scaler >= window.innerWidth) {
            subdivs /= 2;
            scaler /= 2;
        }
    }
    drawCanvas();
});

function tick_to_minidiv(tick) {
    return Math.floor(tick / ticks_per_minidiv);
}

function add_note(lane, subdiv, note_type, duration) {
    if (lane > 5 || lane < 2)
        return;
    if (subdiv >= (subdivs * minidivs))
        return;
    ctx.fillStyle = notes_types.get(note_type);
    ctx.fillRect(subdiv * (px_per_minidiv) + x_offset, (lane - 2) * (chart_height / lanes) + y_offset, px_per_minidiv * (1 + duration / ticks_per_minidiv), chart_height / lanes);
}

canvas.addEventListener('click', (event) => {
    if (event.offsetX < x_offset || event.offsetY < y_offset)
        return;
    let curr_lane = Math.ceil((event.offsetY - y_offset) / (chart_height / lanes)) + 1;
    let curr_subdiv = Math.floor((event.offsetX - x_offset) / (px_per_minidiv));
    if (curr_lane > 5 || curr_lane < 2)
        return;
    if (curr_subdiv >= (subdivs * minidivs))
        return;
    let note = {
        "Tick": curr_subdiv * ticks_per_minidiv,
        "Type": 0,
        "Lane": curr_lane
    }
    if (selected_type !== "Single")
        note["Duration"] = parseFloat(document.getElementById("tick_duration").value) * (level.InitBpm.Bpm / 60) * 480;
    level[Object.keys(level).find((x) => x.includes(selected_type))].push(note)
    console.log("Lane: " + curr_lane + " Subdiv: " + curr_subdiv)
    drawCanvas();
});

function update_duration() {
    duration = parseFloat(document.getElementById("duration").value);
    ticks = level.InitBpm.Tick + Math.floor((duration + level.ScoreOffset) * (level.InitBpm.Bpm / 60) * 480);
    ticks_per_minidiv = Math.floor(ticks / (minidivs * subdivs));
    drawCanvas();
}
