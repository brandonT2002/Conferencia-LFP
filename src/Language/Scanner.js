import Character from "../Utils/Character.js";

export default class Scanner {
    #input;
    #pos_char;
    #buffer;
    #char_line;
    #char_col;
    #next_char;
    #keywords;

    constructor(input) {
        this.#input = input.replace(/\r\n/g, '\n') + '\0';
        this.#pos_char = 0;
        this.#buffer = '';
        this.#char_line = 1;
        this.#char_col = 1;
        this.#next_char = '';
        this.errors = [];
        this.#keywords = {
            entero: 'KW_entero',
            decimal: 'KW_decimal',
            cadena: 'KW_cadena',
            imprimir: 'KW_imprimir',
        };
    }

    #initBuffer(current_char) {
        this.#buffer = current_char;
        this.#char_col ++;
        this.#pos_char ++;
    }

    #addBuffer(current_char) {
        this.#buffer += current_char;
        this.#char_col ++;
        this.#pos_char ++;
    }

    next_token = () => this.#S0();

    #S0() {
        while ((this.#next_char = this.#input[this.#pos_char]) != '\0') {
            // Reconoce caracteres alfabéticos -> S1 
            if (Character.isAlpha(this.#next_char)) {
                this.#initBuffer(this.#next_char);
                return this.#S1();
            }

            // Reconoce caracter comilla doble -> S2
            if (this.#next_char === '"') {
                this.#initBuffer(this.#next_char);
                return this.#S2();
            }

            // Reconoce caracter numérico -> S4
            if(Character.isDigit(this.#next_char)) {
                this.#initBuffer(this.#next_char);
                let tmpToken;
                if((tmpToken = this.#S4())) return tmpToken;
            }

            // Reconoce el simbolo de mayor que (>)
            if(this.#next_char === '>') {
                this.#initBuffer(this.#next_char);
                let tmpToken;
                if((tmpToken = this.#S7())) return tmpToken;
            }

            // Reconoce el signo igual (=)
            if(this.#next_char === '=') {
                this.#initBuffer(this.#next_char);
                return this.#S9();
            }

            // Reconoce el signo más (+)
            if(this.#next_char === '+') {
                this.#initBuffer(this.#next_char);
                return this.#S10();
            }

            // Reconoce el signo menos (-)
            if(this.#next_char === '-') {
                this.#initBuffer(this.#next_char);
                return this.#S11();
            }

            // Reconoce el signo por (*)
            if(this.#next_char === '*') {
                this.#initBuffer(this.#next_char);
                return this.#S12();
            }

            // Reconoce el signo dividido (/)
            if(this.#next_char === '/') {
                this.#initBuffer(this.#next_char);
                return this.#S13();
            }

            // CARACTERES IGNORADOS
            if(this.#next_char === ' ') {
                this.#char_col ++;
            }
            else if(this.#next_char === '\t') {
                this.#char_col += 4;
            }
            else if(this.#next_char === '\n') {
                this.#char_col = 1;
                this.#char_line ++;
            } else {
                // ERROR LÉXICO
                this.#char_col ++;
                this.errors.push({ type: 'Lexical', message: `Caracter no reconocido «${this.#next_char}».`, line: this.#char_line, column: this.#char_col });
            }

            this.#pos_char ++;
        }

        return { lexeme: 'EOF', type: `EOF`, line: this.#char_line, column: this.#char_col };
    }

    // Estado S1: caracteres alfabéticos
    #S1() {
        // Reconoce más caracteres alfanuméricos
        if (Character.isAlphanumeric((this.#next_char = this.#input[this.#pos_char]))) {
            this.#addBuffer(this.#next_char)
            return this.#S1();
        }

        // Retorna el token reconocido
        return { lexeme: this.#buffer, type: this.#keywords[this.#buffer] || 'TK_id', line: this.#char_line, column: this.#char_col };
    }

    // Estado S2: cadena
    #S2() {
        if((this.#next_char = this.#input[this.#pos_char]) !== '"' && this.#next_char !== '\n') {
            this.#addBuffer(this.#next_char);
            return this.#S2();
        }

        this.#addBuffer(this.#next_char);
        return this.#S3();
    }

    // Estado S3: fin de cadena
    #S3() {
        // Cadena
        return { lexeme: this.#buffer.substring(1, this.#buffer.length - 1), type: 'TK_str', line: this.#char_line, column: this.#char_col };
    }

    // Estado S4: número entero
    #S4() {
        // Reconoce más caracteres numéricos
        if(Character.isDigit((this.#next_char = this.#input[this.#pos_char]))) {
            this.#addBuffer(this.#next_char);
            return this.#S4();
        }

        // Reconoce punto decimal -> S5
        if(this.#next_char === '.') {
            this.#addBuffer(this.#next_char);
            return this.#S5();
        }

        // Retorna el token reconocido
        return { lexeme: this.#buffer, type: 'TK_int', line: this.#char_line, column: this.#char_col };
    }

    // Estado S5: número decimal
    #S5() {
        // Reconoce más caracteres numéricos -> S6
        if(Character.isDigit((this.#next_char = this.#input[this.#pos_char]))) {
            this.#addBuffer(this.#next_char);
            return this.#S6();
        }

        // ERROR LÉXICO
        this.errors.push({ type: 'Lexical', message: `Patrón no reconocido «${this.#buffer}».`, line: this.#char_line, column: this.#char_col });
        return null;
    }

    #S6() {
        // Reconoce más caracteres numéricos y es un estado de aceptación -> S6
        if(Character.isDigit((this.#next_char = this.#input[this.#pos_char]))) {
            this.#addBuffer(this.#next_char);
            return this.#S6();
        }

        // Retorna el token reconocido
        return { lexeme: this.#buffer, type: 'TK_float', line: this.#char_line, column: this.#char_col };
    }

    // Estado S7: símbolo de mayor que
    #S7() {
        // Reconoce el simbolo de mayor que (>)
        if((this.#next_char = this.#input[this.#pos_char]) === '>') {
            this.#addBuffer(this.#next_char);
            return this.#S8();
        }

        // ERROR LÉXICO
        this.errors.push({ type: 'Lexical', message: `Caracter no reconocido «${this.#buffer}».`, line: this.#char_line, column: this.#char_col });
        return null;
    }

    // Estado S8: símbolo de flecha (>>)
    #S8() {
        return { lexeme: this.#buffer, type: 'TK_arrow', line: this.#char_line, column: this.#char_col };
    }

    // Estado S9: signo igual (=)
    #S9() {
        return { lexeme: this.#buffer, type: 'TK_assign', line: this.#char_line, column: this.#char_col };
    }

    #S10() {
        return { lexeme: this.#buffer, type: 'TK_add', line: this.#char_line, column: this.#char_col };
    }

    #S11() {
        return { lexeme: this.#buffer, type: 'TK_sub', line: this.#char_line, column: this.#char_col };
    }

    #S12() {
        return { lexeme: this.#buffer, type: 'TK_mult', line: this.#char_line, column: this.#char_col };
    }

    #S13() {
        return { lexeme: this.#buffer, type: 'TK_div', line: this.#char_line, column: this.#char_col };
    }
}