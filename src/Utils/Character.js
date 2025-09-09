const isAlpha = (char) => 
    // A-Z
    (char.charCodeAt(0) >= 65 && char.charCodeAt(0) <= 90) || 
    // a-z
    (char.charCodeAt(0) >= 97 && char.charCodeAt(0) <= 122);

const isDigit = (char) => 
    // 0-9
    char.charCodeAt(0) >= 48 && char.charCodeAt(0) <= 57;

const isAlphanumeric = (char) => isAlpha(char) || isDigit(char);

const Character = {
    isAlpha,
    isDigit,
    isAlphanumeric,
}

export default Character;