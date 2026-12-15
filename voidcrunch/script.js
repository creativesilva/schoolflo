// Void Crunch demo interactions. No accounts or external services are used.
const $ = (id) => document.getElementById(id);

// Interactive 3D Cereal Box Controls (Home Page)
const cerealBox = $("cereal-box");
const boxStage = $("box-stage");
if (cerealBox && boxStage) {
  let rotY = -24;
  let rotX = -6;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let autoSpin = true;

  cerealBox.classList.add("auto-spin");

  const toggleBtn = $("toggle-spin");
  function stopAutoSpin() {
    if (!autoSpin) return;
    autoSpin = false;
    cerealBox.classList.remove("auto-spin");
    cerealBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    if (toggleBtn) toggleBtn.textContent = "Auto Spin";
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      autoSpin = !autoSpin;
      if (autoSpin) {
        cerealBox.classList.add("auto-spin");
        toggleBtn.textContent = "Pause Spin";
      } else {
        cerealBox.classList.remove("auto-spin");
        cerealBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        toggleBtn.textContent = "Auto Spin";
      }
    });
  }

  document.querySelectorAll("[data-rot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAutoSpin();
      const view = btn.dataset.rot;
      if (view === "front") { rotX = -6; rotY = -18; }
      if (view === "right") { rotX = -6; rotY = -75; }
      if (view === "back")  { rotX = -6; rotY = 162; }
      cerealBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });
  });

  boxStage.addEventListener("pointerdown", (e) => {
    stopAutoSpin();
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    cerealBox.style.transition = "none";
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = e.clientX;
    startY = e.clientY;
    rotY += dx * 0.7;
    rotX = Math.max(-35, Math.min(35, rotX - dy * 0.4));
    cerealBox.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    cerealBox.style.transition = "transform 0.6s cubic-bezier(.22, .61, .36, 1)";
  });
}

// Catch the Crunch mini-game
const startButton = $("start-game");
if (startButton) {
  let score = 0;
  let timeLeft = 20;
  let gameTimer = null;
  let best = Number(localStorage.getItem("voidCrunchBest") || 0);
  const scoreEl = $("score");
  const timeEl = $("time-left");
  const target = $("crunch-target");
  const arena = $("game-arena");
  const hint = $("arena-hint");
  const message = $("game-message");
  $("best-score").textContent = `Best: ${best}`;

  function moveTarget() {
    const maxX = Math.max(0, arena.clientWidth - 65);
    const maxY = Math.max(0, arena.clientHeight - 65);
    target.style.left = `${Math.random() * maxX}px`;
    target.style.top = `${Math.random() * maxY}px`;
  }
  function finishGame() {
    clearInterval(gameTimer);
    target.hidden = true;
    hint.hidden = false;
    startButton.disabled = false;
    startButton.textContent = "Play Again";
    if (score > best) {
      best = score;
      localStorage.setItem("voidCrunchBest", String(best));
      $("best-score").textContent = `Best: ${best}`;
    }
    message.textContent = `Time's up! You caught ${score} crunch rings.`;
  }
  startButton.addEventListener("click", () => {
    clearInterval(gameTimer);
    score = 0;
    timeLeft = 20;
    scoreEl.textContent = score;
    timeEl.textContent = timeLeft;
    message.textContent = "Go! Catch the rings!";
    hint.hidden = true;
    target.hidden = false;
    startButton.disabled = true;
    startButton.textContent = "Game Running";
    moveTarget();
    gameTimer = setInterval(() => {
      timeLeft--;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) finishGame();
    }, 1000);
  });
  target.addEventListener("click", () => {
    if (timeLeft <= 0) return;
    score++;
    scoreEl.textContent = score;
    moveTarget();
  });
}

// Simple manual activity log, saved only in this browser.
const activityForm = $("activity-form");
if (activityForm) {
  const todayKey = `voidCrunchActivity-${new Date().toISOString().slice(0, 10)}`;
  let totals = JSON.parse(localStorage.getItem(todayKey) || '{"steps":0,"minutes":0}');
  const renderTotals = () => {
    $("steps-total").textContent = totals.steps.toLocaleString();
    $("minutes-total").textContent = totals.minutes.toLocaleString();
  };
  renderTotals();

  activityForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const steps = Number($("steps-input").value);
    const minutes = Number($("minutes-input").value);
    if (!Number.isFinite(steps) || !Number.isFinite(minutes) || steps < 0 || minutes < 0) return;
    totals.steps += Math.floor(steps);
    totals.minutes += Math.floor(minutes);
    localStorage.setItem(todayKey, JSON.stringify(totals));
    renderTotals();
    $("activity-message").textContent = "Activity saved on this device. Nice work!";
    activityForm.reset();
  });

  $("reset-activity").addEventListener("click", () => {
    totals = { steps: 0, minutes: 0 };
    localStorage.setItem(todayKey, JSON.stringify(totals));
    renderTotals();
    $("activity-message").textContent = "Today's demo totals have been reset.";
  });
}

// Memory Match game (Increased to 12 pairs / 24 cards)
const mb = document.getElementById("memory-board");
if (mb) {
  const syms = ["🌙", "🔥", "⭐", "🍇", "👾", "💎", "🪐", "🍩", "🚀", "⚡", "🛸", "🌌"];
  let first = null, locked = false, moves = 0, pairs = 0;

  function resetMemory() {
    const deck = [...syms, ...syms].sort(() => Math.random() - 0.5);
    first = null;
    locked = false;
    moves = 0;
    pairs = 0;
    document.getElementById("memory-moves").textContent = "Moves: 0";
    const pairsEl = document.getElementById("memory-pairs");
    if (pairsEl) pairsEl.textContent = `Pairs: 0 / ${syms.length}`;
    document.getElementById("memory-message").textContent = `Find all ${syms.length} matching pairs!`;
    mb.innerHTML = "";

    deck.forEach((s) => {
      const b = document.createElement("button");
      b.className = "memory-card";
      b.type = "button";
      b.textContent = "?";
      b.dataset.s = s;
      b.addEventListener("click", () => {
        if (locked || b.classList.contains("flipped") || b.classList.contains("matched")) return;
        b.textContent = s;
        b.classList.add("flipped");
        if (!first) {
          first = b;
          return;
        }
        moves++;
        document.getElementById("memory-moves").textContent = `Moves: ${moves}`;
        if (first.dataset.s === b.dataset.s) {
          first.classList.add("matched");
          b.classList.add("matched");
          first = null;
          pairs++;
          if (pairsEl) pairsEl.textContent = `Pairs: ${pairs} / ${syms.length}`;
          if (pairs === syms.length) {
            document.getElementById("memory-message").textContent = `All ${syms.length} pairs found in ${moves} moves! Cosmic memory!`;
          }
        } else {
          locked = true;
          const old = first;
          setTimeout(() => {
            old.textContent = "?";
            b.textContent = "?";
            old.classList.remove("flipped");
            b.classList.remove("flipped");
            first = null;
            locked = false;
          }, 700);
        }
      });
      mb.appendChild(b);
    });
  }
  document.getElementById("memory-reset").addEventListener("click", resetMemory);
  resetMemory();
}

// Maze Run game (13x13 semi-hard labyrinth with verified exit 'E')
const maze = document.getElementById("maze-board");
if (maze) {
  const map = [
    "#############",
    "#S..#...#...#",
    "###.#.#.#.#.#",
    "#...#.#...#.#",
    "#.###.#####.#",
    "#.#...#.....#",
    "#.#.###.###.#",
    "#...#...#.#.#",
    "#####.###.#.#",
    "#.....#...#.#",
    "#.#####.###.#",
    "#.......#..E#",
    "#############"
  ];
  let p = { r: 1, c: 1 }, moves = 0, won = false;

  function draw() {
    maze.innerHTML = "";
    map.forEach((row, r) => [...row].forEach((ch, c) => {
      const d = document.createElement("div");
      const isPlayer = r === p.r && c === p.c;
      d.className = "maze-cell" +
        (ch === "#" ? " wall" : "") +
        (isPlayer ? " player" : "") +
        (ch === "E" ? " exit" : "");
      d.textContent = isPlayer ? "●" : ch === "S" ? "S" : ch === "E" ? "★" : "";
      maze.appendChild(d);
    }));
    document.getElementById("maze-status").textContent = `Moves: ${moves}`;
  }

  function move(dir) {
    if (won) return;
    const v = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir];
    if (!v) return;
    const r = p.r + v[0], c = p.c + v[1];
    if (!map[r]?.[c] || map[r][c] === "#") return;
    p = { r, c };
    moves++;
    draw();
    if (map[r][c] === "E") {
      won = true;
      document.getElementById("maze-message").textContent = `★ You escaped the Void Maze in ${moves} moves!`;
    }
  }

  document.querySelectorAll("[data-move]").forEach((b) =>
    b.addEventListener("click", () => move(b.dataset.move))
  );
  document.addEventListener("keydown", (e) => {
    const k = {
      ArrowUp: "up", w: "up", W: "up",
      ArrowDown: "down", s: "down", S: "down",
      ArrowLeft: "left", a: "left", A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };
    if (k[e.key]) {
      e.preventDefault();
      move(k[e.key]);
    }
  });
  document.getElementById("maze-reset").addEventListener("click", () => {
    p = { r: 1, c: 1 };
    moves = 0;
    won = false;
    document.getElementById("maze-message").textContent = "Find your path from S to ★!";
    draw();
  });
  draw();
}

// Void Trivia quiz (12 questions scaling from Easy -> Medium -> Hard -> Cosmic)
const tq = document.getElementById("trivia-question");
if (tq) {
  const qs = [
    // EASY (1-3)
    { level: "EASY", q: "Which planet in our solar system is known as the Red Planet?", a: ["Venus", "Mars", "Jupiter", "Saturn"], c: 1 },
    { level: "EASY", q: "How many sides does a regular hexagon have?", a: ["Five", "Six", "Seven", "Eight"], c: 1 },
    { level: "EASY", q: "What is the largest mammal on Earth?", a: ["Blue whale", "African elephant", "Giraffe", "Polar bear"], c: 0 },

    // MEDIUM (4-6)
    { level: "MEDIUM", q: "Which gas makes up most of Earth's atmosphere?", a: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], c: 2 },
    { level: "MEDIUM", q: "What is the hardest natural substance found on Earth?", a: ["Quartz", "Titanium", "Obsidian", "Diamond"], c: 3 },
    { level: "MEDIUM", q: "Which planet has the most prominent ring system?", a: ["Uranus", "Saturn", "Neptune", "Mars"], c: 1 },

    // HARD (7-9)
    { level: "HARD", q: "What is the name of the supermassive black hole at the center of the Milky Way?", a: ["Cygnus X-1", "Messier 87*", "Sagittarius A*", "Andromeda Core"], c: 2 },
    { level: "HARD", q: "Which chemical element has the symbol 'W' on the periodic table?", a: ["Tungsten", "Wolframite", "Tin", "Bismuth"], c: 0 },
    { level: "HARD", q: "Approximately how long does it take light from the Sun to reach Earth?", a: ["8 seconds", "8 minutes", "8 hours", "8 days"], c: 1 },

    // COSMIC / EXPERT (10-12)
    { level: "COSMIC", q: "In astronomy, what is the boundary around a black hole beyond which nothing—not even light—can escape?", a: ["Roche Limit", "Photon Sphere", "Event Horizon", "Lagrange Point"], c: 2 },
    { level: "COSMIC", q: "Which moon of Saturn has a thick nitrogen-rich atmosphere and liquid methane lakes?", a: ["Europa", "Titan", "Enceladus", "Ganymede"], c: 1 },
    { level: "COSMIC", q: "What cosmic phenomenon refers to the vast, nearly empty spaces between galaxy filaments?", a: ["Cosmic Voids", "Dark Nebulae", "Oort Clouds", "Magnetospheres"], c: 0 }
  ];

  let i = 0, score = 0, answered = false;

  function render() {
    answered = false;
    const q = qs[i];
    const next = document.getElementById("trivia-next");
    const area = document.getElementById("trivia-answers");
    const diffBadge = document.getElementById("trivia-difficulty");

    if (diffBadge) diffBadge.textContent = `DIFFICULTY: ${q.level}`;
    document.getElementById("trivia-progress").textContent = `Question ${i + 1} of ${qs.length}`;
    document.getElementById("trivia-progress-bar").style.width = `${((i + 1) / qs.length) * 100}%`;
    tq.textContent = q.q;
    document.getElementById("trivia-message").textContent = "Choose your answer.";
    next.disabled = true;
    next.textContent = i === qs.length - 1 ? "See Results" : "Next Question";
    area.innerHTML = "";

    q.a.forEach((a, j) => {
      const b = document.createElement("button");
      b.className = "trivia-answer";
      b.textContent = a;
      b.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        if (j === q.c) score++;
        [...area.children].forEach((x, n) => {
          x.disabled = true;
          if (n === q.c) x.classList.add("correct");
          else if (n === j) x.classList.add("incorrect");
        });
        document.getElementById("trivia-message").textContent =
          j === q.c ? "Correct! Nice work." : `Not quite — the answer is ${q.a[q.c]}.`;
        next.disabled = false;
      });
      area.appendChild(b);
    });
  }

  document.getElementById("trivia-next").addEventListener("click", () => {
    if (!answered) return;
    if (i < qs.length - 1) {
      i++;
      render();
    } else {
      tq.textContent = `You scored ${score} out of ${qs.length}!`;
      document.getElementById("trivia-answers").innerHTML = "";
      const diffBadge = document.getElementById("trivia-difficulty");
      if (diffBadge) diffBadge.textContent = "QUIZ COMPLETE";
      document.getElementById("trivia-message").textContent =
        score === qs.length
          ? "12/12! True Void Keeper mastery!"
          : score >= 8
          ? "Impressive cosmic knowledge! Try again for a perfect 12!"
          : "Thanks for playing! Try again to climb higher into the Void.";
      const b = document.getElementById("trivia-next");
      b.textContent = "Play Again";
      b.onclick = () => {
        i = 0;
        score = 0;
        b.onclick = null;
        render();
      };
    }
  });

  render();
}
