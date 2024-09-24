document.addEventListener('DOMContentLoaded', function() {
  const stickyNote = document.querySelector('.draggable'); // Ensure the correct class name
  let maxSpeed = 20;
  let minX = 0; // Define minimum x position
  let minY = 0; // Define minimum y position
  let maxX = window.innerWidth - stickyNote.offsetWidth; // Example maximum X position
  let maxY = window.innerHeight - stickyNote.offsetHeight; // Example maximum Y position
  const textarea = stickyNote.querySelector('textarea');
  const resizeBtn = document.querySelector('.resize');
  let isPinned = false;
  let isResizeEnabled = true;
  const position = { x: 0, y: 0 };

  function saveData() {
      if (!textarea) return; // Guard clause to prevent errors
      const data = {
          content: textarea.value,
          position: position,
          size: {
              width: stickyNote.style.width || '200px',
              height: stickyNote.style.height || '200px'
          },
          isPinned: isPinned,
          isResizeEnabled: isResizeEnabled
      };
      localStorage.setItem('stickyNoteData', JSON.stringify(data));
  }

  function loadData() {
      const savedData = localStorage.getItem('stickyNoteData');
      if (savedData) {
          const data = JSON.parse(savedData);
          if (textarea) textarea.value = data.content || '';
          position.x = data.position?.x || 0; // Default to 0 if undefined
          position.y = data.position?.y || 0; // Default to 0 if undefined
          stickyNote.style.transform = `translate(${position.x}px, ${position.y}px)`;
          stickyNote.style.width = data.size?.width || '200px'; // Default width
          stickyNote.style.height = data.size?.height || '200px'; // Default height
          isPinned = data.isPinned || false; // Default to false
          isResizeEnabled = data.isResizeEnabled || true; // Default to true
          if (resizeBtn) resizeBtn.textContent = isResizeEnabled ? "Resize Disable" : "Resize Enable";
      }
  }

  interact('.draggable')
    .draggable({
      inertia: true,
      listeners: {
        move(event) {
          if (isPinned) return;

          // Update maxX and maxY dynamically
          maxX = window.innerWidth - stickyNote.offsetWidth;
          maxY = window.innerHeight - stickyNote.offsetHeight;

          let dx = event.dx;
          let dy = event.dy;

          const displacement = Math.sqrt(dx * dx + dy * dy);
          if (displacement > maxSpeed) {
            const scalingFactor = maxSpeed / displacement;
            dx *= scalingFactor;
            dy *= scalingFactor;
          }

          // Update position
          position.x += dx;
          position.y += dy;

          // Constrain position within the defined limits
          position.x = Math.max(minX, Math.min(maxX, position.x));
          position.y = Math.max(minY, Math.min(maxY, position.y));

          // Bring back into view if out of bounds
        if (position.x < minX) {
          position.x = minX; // Snap to left edge
        } else if (position.x > maxX) {
          position.x = maxX; // Snap to right edge
        }

        if (position.y < minY) {
          position.y = minY; // Snap to top edge
        } else if (position.y > maxY) {
          position.y = maxY; // Snap to bottom edge
        }

          // Apply position to the element
          event.target.style.transform = `translate(${position.x}px, ${position.y}px)`;
        },
      },
    })
    .resizable({
      edges: { top: true, left: true, bottom: true, right: true },
      listeners: {
        move(event) {
          if (!isResizeEnabled) return;
          Object.assign(event.target.style, {
            width: `${event.rect.width}px`,
            height: `${event.rect.height}px`,
          });
        },
      },
    });

  document.querySelector('.pin').addEventListener('click', () => {
    isPinned = true;
    console.log("Pinned");
    saveData();
  });

  document.querySelector('.unPin').addEventListener('click', () => {
    isPinned = false;
    console.log("Unpinned");
    saveData();
  });

  resizeBtn.addEventListener('click', () => {
    isResizeEnabled = !isResizeEnabled;
    resizeBtn.textContent = isResizeEnabled ? "Resize Disable" : "Resize Enable";
    console.log(resizeBtn.textContent);
    saveData();
  });

  document.querySelector('.clear').addEventListener('click', () => {
    if (textarea) textarea.value = '';
    console.log("Data cleared");
    saveData();
  });

  // Optional: Uncomment to enable data loading
  loadData();

  // Update maxX and maxY on window resize
  window.addEventListener('resize', () => {
    maxX = window.innerWidth - stickyNote.offsetWidth;
    maxY = window.innerHeight - stickyNote.offsetHeight;
  });
});
