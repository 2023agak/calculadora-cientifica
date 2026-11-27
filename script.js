(() => {

  const display =
    document.getElementById("display");

  const expressionEl =
    document.getElementById("expression");

  const statusEl =
    document.getElementById("status");

  const buttons =
    document.querySelectorAll(".key");


  let current = "0";
  let expression = "";
  let justEvaluated = false;
  let lastAnswer = 0;


  /* -------------------------
     MOSTRAR EN PANTALLA
  ------------------------- */

  function show() {

    display.textContent =
      current || "0";

    expressionEl.textContent =
      expression;

    display.scrollLeft =
      display.scrollWidth;
  }


  /* -------------------------
     MENSAJE INFERIOR
  ------------------------- */

  function status(message) {

    statusEl.textContent =
      message;
  }


  /* -------------------------
     FORMATEAR RESULTADOS
  ------------------------- */

  function formatNumber(value) {

    if (!Number.isFinite(value)) {

      throw new Error(
        "Resultado no válido"
      );

    }

    if (Math.abs(value) < 1e-12) {

      value = 0;

    }

    return Number.parseFloat(
      value.toPrecision(12)
    ).toString();
  }


  /* -------------------------
     FACTORIAL
  ------------------------- */

  function factorial(n) {

    if (
      !Number.isFinite(n) ||
      n < 0 ||
      !Number.isInteger(n)
    ) {

      throw new Error(
        "El factorial necesita un número entero"
      );

    }

    if (n > 170) {

      throw new Error(
        "Número demasiado grande"
      );

    }

    let result = 1;

    for (
      let i = 2;
      i <= n;
      i++
    ) {

      result *= i;

    }

    return result;
  }


  /* -------------------------
     PREPARAR EXPRESIÓN
  ------------------------- */

  function prepareExpression(value) {

    let expr = value
      .replaceAll("×", "*")
      .replaceAll("÷", "/")
      .replaceAll("−", "-")
      .replaceAll("π", "Math.PI")
      .replaceAll("e", "Math.E")
      .replaceAll(
        "ANS",
        `(${lastAnswer})`
      )
      .replaceAll("^", "**");


    /* Porcentaje */

    expr = expr.replace(
      /(\d+(?:\.\d+)?)%/g,
      "($1/100)"
    );


    /* Factorial */

    expr = expr.replace(
      /(\d+(?:\.\d+)?)!/g,
      "factorial($1)"
    );


    /* Multiplicación automática */

    expr = expr.replace(
      /(\d|\))(?=Math\.PI|Math\.E|\()/g,
      "$1*"
    );


    return expr;
  }


  /* -------------------------
     CALCULAR
  ------------------------- */

  function calculate(value) {

    const expr =
      prepareExpression(value);


    /*
      Permitimos solamente
      expresiones creadas
      por la calculadora.
    */

    if (
      !/^[0-9+\-*/().\sA-Za-z_]+$/.test(expr)
    ) {

      throw new Error(
        "Expresión no válida"
      );

    }


    const result =
      Function(
        "factorial",
        `"use strict"; return (${expr});`
      )(factorial);


    return result;
  }


  /* -------------------------
     AGREGAR NÚMEROS
  ------------------------- */

  function addNumber(value) {

    if (justEvaluated) {

      current =
        value === "."
          ? "0."
          : value;

      expression =
        current;

      justEvaluated =
        false;

      show();

      return;
    }


    if (
      current === "0" &&
      value !== "."
    ) {

      current = "";

    }


    if (
      value === "." &&
      current.includes(".")
    ) {

      return;

    }


    current += value;

    expression =
      current;

    show();
  }


  /* -------------------------
     AGREGAR OPERADORES
  ------------------------- */

  function addOperator(operator) {

    if (justEvaluated) {

      expression =
        current;

      justEvaluated =
        false;

    }


    if (!expression) {

      if (operator === "-") {

        expression = "-";

        current = "-";

        show();

      }

      return;
    }


    /* Evita operadores repetidos */

    if (
      /[+\-*/]$/.test(expression)
    ) {

      expression =
        expression.slice(0, -1);

    }


    expression += operator;

    current =
      expression;

    show();
  }


  /* -------------------------
     AGREGAR SÍMBOLOS
  ------------------------- */

  function addSymbol(symbol) {

    if (justEvaluated) {

      current = "0";

      expression = "";

      justEvaluated = false;
    }


    if (
      symbol === "(" &&
      current === "0"
    ) {

      current = "";

    }


    expression += symbol;

    current =
      expression;

    show();
  }


  /* -------------------------
     OPERACIONES CIENTÍFICAS
  ------------------------- */

  function unaryOperation(
    label,
    operation
  ) {

    try {

      const value =
        calculate(
          current || "0"
        );


      const result =
        operation(value);


      const formatted =
        formatNumber(result);


      expression =
        `${label}(${current})`;

      current =
        formatted;

      lastAnswer =
        result;

      justEvaluated =
        true;


      show();

      status(
        "Resultado listo ♡"
      );

    } catch (error) {

      status(
        error.message
      );

    }
  }


  /* -------------------------
     ACCIONES
  ------------------------- */

  function execute(action) {

    switch (action) {

      case "clear":

        current = "0";

        expression = "";

        justEvaluated = false;

        status(
          "Lista para calcular ♡"
        );

        show();

        break;


      case "backspace":

        if (justEvaluated) {

          current = "0";

          expression = "";

          justEvaluated = false;

        } else {

          expression =
            expression.slice(0, -1);

          current =
            expression || "0";

        }

        show();

        break;


      case "add":

        addOperator("+");

        break;


      case "subtract":

        addOperator("-");

        break;


      case "multiply":

        addOperator("*");

        break;


      case "divide":

        addOperator("/");

        break;


      case "power":

        addOperator("**");

        break;


      /* IGUAL */

      case "equals":

        if (!expression) {

          return;

        }


        try {

          const result =
            calculate(expression);


          const formatted =
            formatNumber(result);


          expressionEl.textContent =
            `${expression} =`;


          current =
            formatted;


          lastAnswer =
            result;


          justEvaluated =
            true;


          display.textContent =
            formatted;


          status(
            "¡Hecho! ♡"
          );

        } catch (error) {

          status(
            error.message ||
            "No se pudo calcular"
          );

        }

        break;


      /* SIN */

      case "sin":

        unaryOperation(
          "sin",
          value =>
            Math.sin(
              value *
              Math.PI /
              180
            )
        );

        break;


      /* COS */

      case "cos":

        unaryOperation(
          "cos",
          value =>
            Math.cos(
              value *
              Math.PI /
              180
            )
        );

        break;


      /* TAN */

      case "tan":

        unaryOperation(
          "tan",
          value => {

            const radians =
              value *
              Math.PI /
              180;


            if (
              Math.abs(
                Math.cos(radians)
              ) < 1e-12
            ) {

              throw new Error(
                "Tangente indefinida"
              );

            }


            return Math.tan(
              radians
            );
          }
        );

        break;


      /* LN */

      case "ln":

        unaryOperation(
          "ln",
          value => {

            if (value <= 0) {

              throw new Error(
                "ln necesita un número positivo"
              );

            }

            return Math.log(value);
          }
        );

        break;


      /* LOG */

      case "log":

        unaryOperation(
          "log",
          value => {

            if (value <= 0) {

              throw new Error(
                "log necesita un número positivo"
              );

            }

            return Math.log10(value);
          }
        );

        break;


      /* RAÍZ */

      case "sqrt":

        unaryOperation(
          "√",
          value => {

            if (value < 0) {

              throw new Error(
                "No existe una raíz real de un negativo"
              );

            }

            return Math.sqrt(value);
          }
        );

        break;


      /* CUADRADO */

      case "square":

        unaryOperation(
          "sqr",
          value =>
            value ** 2
        );

        break;


      /* FACTORIAL */

      case "factorial":

        unaryOperation(
          "!",
          factorial
        );

        break;


      /* PORCENTAJE */

      case "percent":

        unaryOperation(
          "%",
          value =>
            value / 100
        );

        break;


      /* PARÉNTESIS */

      case "leftParen":

        addSymbol("(");

        break;


      case "rightParen":

        addSymbol(")");

        break;


      /* PI */

      case "pi":

        addSymbol("π");

        break;


      /* E */

      case "e":

        addSymbol("e");

        break;


      /* ANS */

      case "ans":

        addSymbol("ANS");

        break;

    }
  }


  /* -------------------------
     BOTONES
  ------------------------- */

  buttons.forEach(button => {

    button.addEventListener(
      "click",
      () => {

        if (
          button.dataset.value !==
          undefined
        ) {

          addNumber(
            button.dataset.value
          );

        } else if (
          button.dataset.action
        ) {

          execute(
            button.dataset.action
          );

        }

      }
    );

  });


  /* -------------------------
     TECLADO DE LA PC
  ------------------------- */

  document.addEventListener(
    "keydown",
    event => {

      const key =
        event.key;


      if (
        /^[0-9.]$/.test(key)
      ) {

        addNumber(key);

        return;
      }


      const operators = {

        "+": "add",

        "-": "subtract",

        "*": "multiply",

        "/": "divide"

      };


      if (operators[key]) {

        execute(
          operators[key]
        );

        event.preventDefault();

        return;
      }


      if (
        key === "Enter" ||
        key === "="
      ) {

        execute("equals");

        event.preventDefault();

        return;
      }


      if (
        key === "Backspace"
      ) {

        execute("backspace");

        event.preventDefault();

        return;
      }


      if (
        key === "Escape"
      ) {

        execute("clear");

        return;
      }


      if (key === "(") {

        execute(
          "leftParen"
        );

        return;
      }


      if (key === ")") {

        execute(
          "rightParen"
        );

        return;
      }


      if (key === "%") {

        execute(
          "percent"
        );

      }

    }
  );


  /* Mostrar 0 al abrir */

  show();

})();