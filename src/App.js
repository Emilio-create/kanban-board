import React, { useState } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import "./App.css";

function App() {
  const [columns, setColumns] = useState({
    todo: { name: "To Do", items: [] },
    inprogress: { name: "In Progress", items: [] },
    done: { name: "Done", items: [] },
  });

  const [newTask, setNewTask] = useState("");
  const [newColor, setNewColor] = useState("#4a90e2");

  const handleAddTask = (columnId) => {
    if (!newTask) return;
    const task = { id: Date.now().toString(), content: newTask, color: newColor };
    setColumns({
      ...columns,
      [columnId]: {
        ...columns[columnId],
        items: [...columns[columnId].items, task],
      },
    });
    setNewTask("");
  };

  const handleDeleteTask = (columnId, taskId) => {
    const newItems = columns[columnId].items.filter((item) => item.id !== taskId);
    setColumns({ ...columns, [columnId]: { ...columns[columnId], items: newItems } });
  };

  const handleEditTask = (columnId, taskId, newContent) => {
    const newItems = columns[columnId].items.map((item) =>
      item.id === taskId ? { ...item, content: newContent } : item
    );
    setColumns({ ...columns, [columnId]: { ...columns[columnId], items: newItems } });
  };

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      // reorder within same column
      const items = Array.from(columns[source.droppableId].items);
      const [reordered] = items.splice(source.index, 1);
      items.splice(destination.index, 0, reordered);
      setColumns({
        ...columns,
        [source.droppableId]: { ...columns[source.droppableId], items },
      });
    } else {
      // move to another column
      const sourceItems = Array.from(columns[source.droppableId].items);
      const [movedItem] = sourceItems.splice(source.index, 1);
      const destItems = Array.from(columns[destination.droppableId].items);
      destItems.splice(destination.index, 0, movedItem);

      setColumns({
        ...columns,
        [source.droppableId]: { ...columns[source.droppableId], items: sourceItems },
        [destination.droppableId]: { ...columns[destination.droppableId], items: destItems },
      });
    }
  };

  return (
    <div className="board">
      <DragDropContext onDragEnd={onDragEnd}>
        {Object.entries(columns).map(([columnId, column]) => (
          <div key={columnId} className="column">
            <h2 className="column-title">{column.name}</h2>
            <div className="add-task">
              <input
                type="text"
                placeholder="New Task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
              />
              <input type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
              <button onClick={() => handleAddTask(columnId)}>Add</button>
            </div>
            <Droppable droppableId={columnId}>
              {(provided) => (
                <div
                  className="task-list"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {column.items.map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided) => (
                        <div
                          className="task-card"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{ backgroundColor: task.color, ...provided.draggableProps.style }}
                        >
                          <input
                            type="text"
                            value={task.content}
                            onChange={(e) => handleEditTask(columnId, task.id, e.target.value)}
                            style={{
                              border: "none",
                              background: "transparent",
                              flex: 1,
                              color: "#fff",
                              fontWeight: "bold",
                            }}
                          />
                          <div className="task-buttons">
                            <button onClick={() => handleDeleteTask(columnId, task.id)}>✕</button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </DragDropContext>
    </div>
  );
}

export default App;
