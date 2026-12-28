export const numberBases = [[2,'Binary'],[8,'Octal'],[10,'Decimal'],[16,'Hexadecimal']];

export function convertInteger(input,base){
  const raw=input.trim().toUpperCase();
  const digits=raw.replace(/^[+-]/,'');
  if(!digits)throw Error('Enter a whole number first.');
  if(digits.length>64)throw Error('Enter up to 64 digits.');
  const alphabet='0123456789ABCDEF'.slice(0,base);
  let magnitude=0n;
  const terms=[];
  for(const [i,char] of Array.from(digits).entries()){
    const digit=alphabet.indexOf(char);
    if(digit<0)throw Error('Base '+base+' accepts digits '+alphabet+'. Check your input.');
    magnitude=magnitude*BigInt(base)+BigInt(digit);
    terms.push(digit+' × '+base+'^'+(digits.length-i-1));
  }
  const value=raw.startsWith('-')?-magnitude:magnitude;
  return {value,magnitude,terms,equivalents:numberBases.map(([b])=>value.toString(b).toUpperCase())};
}

export function divisionSteps(magnitude,base){
  const rows=[],radix=BigInt(base);
  let current=magnitude;
  do {
    const quotient=current/radix,remainder=current%radix;
    rows.push([current,quotient,remainder.toString(base).toUpperCase()]);
    current=quotient;
  }while(current);
  return rows;
}
