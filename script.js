
    /* ----- Referencias al DOM ----- */
    const pantallaResultado = document.getElementById('resultado');
    const pantallaExpresion  = document.getElementById('expresion');
    const botones            = document.querySelectorAll('.btn');

    /* ----- Estado de la calculadora ----- */
    let expresion    = '';
    let recienCalculo = false;

    /* ----- Función principal: procesar cada pulsación ----- */
    function presionar(valor) {

      const operadores = ['+', '-', '*', '/'];

      /* Limpiar todo */
      if (valor === 'clear') {
        expresion     = '';
        recienCalculo  = false;
        actualizar('0', '');
        return;
      }

      /* Cambiar signo */
      if (valor === 'signo') {
        try {
          let num = parseFloat(Function('"use strict"; return (' + expresion + ')')());
          expresion = String(num * -1);
          actualizar(expresion, '');
        } catch (e) { /* nada */ }
        return;
      }

      /* Porcentaje */
      if (valor === '%') {
        try {
          let num = parseFloat(Function('"use strict"; return (' + expresion + ')')());
          expresion = String(num / 100);
          actualizar(expresion, '');
        } catch (e) { /* nada */ }
        return;
      }

      /* Igual: evaluar la expresión */
      if (valor === '=') {
        if (!expresion) return;
        try {
          pantallaExpresion.textContent = formatearExpresion(expresion);
          let resultado = Function('"use strict"; return (' + expresion + ')')();
          resultado = parseFloat(resultado.toFixed(10));
          expresion     = String(resultado);
          recienCalculo  = true;
          pantallaResultado.textContent = resultado;
        } catch (e) {
          pantallaResultado.textContent = 'Error';
          expresion = '';
        }
        return;
      }

      /* Si acaba de calcular y se escribe un número, reiniciar */
      if (recienCalculo && !operadores.includes(valor)) {
        expresion    = '';
        recienCalculo = false;
        pantallaExpresion.textContent = '';
      }
      recienCalculo = false;

      /* Evitar dos operadores seguidos */
      if (operadores.includes(valor) && operadores.includes(expresion.slice(-1))) {
        expresion = expresion.slice(0, -1);
      }

      /* Evitar dos puntos decimales en el mismo número */
      if (valor === '.') {
        const partes = expresion.split(/[\+\-\*\/]/);
        if (partes[partes.length - 1].includes('.')) return;
      }

      /* Agregar el valor a la expresión */
      expresion += valor;

      /* Mostrar resultado en vivo si la expresión es válida */
      try {
        let preview = Function('"use strict"; return (' + expresion + ')')();
        pantallaResultado.textContent = parseFloat(preview.toFixed(10));
      } catch (e) {
        pantallaResultado.textContent = formatearExpresion(expresion);
      }

      pantallaExpresion.textContent = formatearExpresion(expresion);
    }

    /* ----- Reemplazar símbolos para mostrar en pantalla ----- */
    function formatearExpresion(expr) {
      return expr
        .replace(/\*/g, '×')
        .replace(/\//g, '÷');
    }

    /* ----- Actualizar ambas pantallas ----- */
    function actualizar(resultado, expr) {
      pantallaResultado.textContent = resultado;
      pantallaExpresion.textContent = expr;
    }

    /* ----- Asignar eventos a cada botón ----- */
    botones.forEach(function(boton) {
      boton.addEventListener('click', function() {
        presionar(this.dataset.valor);
      });
    });

    /* ----- Soporte de teclado ----- */
    document.addEventListener('keydown', function(evento) {
      const teclasMapeadas = {
        'Enter'    : '=',
        'Escape'   : 'clear',
        'Backspace': 'clear'
      };
      const tecla = teclasMapeadas[evento.key] || evento.key;
      const validos = '0123456789.+-*/=%';
      if (validos.includes(tecla)) {
        presionar(tecla);
      }
    });
