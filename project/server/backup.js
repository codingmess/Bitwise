import {DatabaseSync,backup} from 'node:sqlite';
import {rename,readdir,unlink} from 'node:fs/promises';
import {join} from 'node:path';
const dir=process.env.BACKUP_DIR||'/backups';
const db=new DatabaseSync(process.env.DB_PATH,{readOnly:true});
const filename='bitwise-'+new Date().toISOString().replaceAll(':','-')+'.sqlite';
const partial=join(dir,filename+'.partial');
try{await backup(db,partial);await rename(partial,join(dir,filename));}
finally{db.close();}
const snapshots=(await readdir(dir)).filter(f=>/^bitwise-[\dTZ.-]+\.sqlite$/.test(f)).sort();
for(const file of snapshots.slice(0,-7))await unlink(join(dir,file));
