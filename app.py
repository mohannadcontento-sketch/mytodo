from flask import send_from_directory , Flask, render_template,request,redirect,url_for,json,jsonify,session
import sqlite3
from werkzeug.security import generate_password_hash , check_password_hash
app = Flask(__name__)
app.secret_key ='mo'
# task = ["اشتري لبن", " اعمل المشروع","اكتب المقال"]
def init_db():
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    c.execute("""CREATE TABLE IF NOT EXISTS tasks(
        id INTEGER PRIMARY KEY AUTOINCREMENT ,
        task TEXT NOT NULL,
        user_id INTEGER NOT NULL,
        status INTEGER DEFAULT "0",
        FOREIGN KEY (user_id) REFERENCES users(id)
         
        )""")
    c.execute('''
    CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT ,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT DEFAULT "user"
        )''')


    c.execute(" UPDATE users SET role = 'admin' WHERE id = 1 ")
    conn.commit()
    conn.close()
def get_task(): 

    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    conn.row_factory=sqlite3.Row
    if 'user_id' not in session:
        return jsonify({'error':'يجب تسجيل الدخول لتستطيع كتابه المهام'})
    
    current_user_id = session['user_id']
    
    rows = c.execute(" SELECT id , task , status FROM tasks WHERE user_id = (?) ",(current_user_id,)).fetchall()
    tasks = [row for row in rows]
    print(tasks)
    # tasks = [dit(row) for row in rows]
    # conn.commit()
    # conn.close()
    return tasks
def add_task(task):
    if 'user_id' not in session:
        return jsonify({'error':'يجب تسجيل الدخول لتستطيع كتابه المهام'})
    current_user_id = session['user_id']
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    c.execute("INSERT INTO tasks(task,user_id) VALUES (?,?)" ,(task,current_user_id))
    conn.commit()
    conn.close()
# def delete_tasks():
    
 


@app.route("/" , methods = ["GET","POST"])
def home():

    return render_template( "base.html" )
@app.route("/sw.js")
def sw():
    return send_from_directory(".","sw.js")
@app.route("/manifest.json")
def manifest():
    return send_from_directory(".","manifest.json")   

@app.route('/get_task')
def get_tasks():
    return jsonify(get_task())

@app.route('/check_session', methods = ['GET'])
def check():
    if 'user_id' in session:
        return jsonify({'success':True})
    else:
        return jsonify({'success':False})


@app.route('/admin')
def admin_control():
    
    if 'user_id' not in session :
        return jsonify({'error' : 'login required'})
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    user= c.execute(" SELECT id , role FROM users WHERE id = ? ", (session['user_id'],)).fetchall()

    if not user:
        return jsonify({'error' :'مفيش يوزر'})
    if user[0][1] != 'admin':
        print(user[0])
        return jsonify({"error" : "المستخدم مش ادمن "})
    return jsonify({"success": "اهلا بال admin"})
@app.route('/user_data')
def user_data() :
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    conn.row_factory=sqlite3.Row
    if 'user_id' not in session:
        return jsonify({'error':'يجب تسجيل الدخول لتستطيع كتابه المهام'})
        
    rows = c.execute(" SELECT * FROM users ").fetchall()
    users = [row for row in rows]
    print(users)
    
    return jsonify(users) 
@app.route('/status', methods = ['POST'])
def status():
    data = request.get_json()
    task_id = data.get('id')
    status = data.get('status')
    print('status:',status , 'task_id:',task_id)
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    c.execute("UPDATE tasks SET status = ? WHERE id = ? " , (status,task_id,))
    conn.commit()
    conn.close()
    return jsonify({"status":"ko","task_id": task_id ,"new_status":status})
@app.route('/add_task', methods = ['POST'])
def add_task_route():
    data = request.get_json()
    print("data return" , data)
    task = data.get("task") 
    if task:
        add_task(task)
        return jsonify({"success":True ,"task": task})
    return jsonify({"success":False})  


@app.route('/delete', methods = ['POST'])
def delete_tasks():
    data = request.get_json()
    task_ids = data.get("task_ids",[]) 
    print("mohaned",task_ids)
     # يستقبل كل الـ IDs
    if not task_ids:
        return jsonify({"success": False ,"error":"المهمه غير موجوده"} )
    conn = sqlite3.connect("tasks.db")
    c = conn.cursor()
    PLS = ','.join(['?']*len(task_ids))
    sql_query =f'DELETE FROM tasks WHERE id IN ({PLS})'
    c.execute(sql_query , task_ids)
    conn.commit()
    conn.close()

    return jsonify({"success": True})

@app.route('/delete_user', methods = ['POST'])
def delete_user():
    data = request.get_json()
    user_ids = data.get("user_ids",[]) 
    print("mohaned",user_ids)
     # يستقبل كل الـ IDs
    if not user_ids:
        return jsonify({"success": False ,"error":"المهمه غير موجوده"} )
    conn = sqlite3.connect("tasks.db")
    c = conn.cursor()
    PLS = ','.join(['?']*len(user_ids))
    sql_query =f'DELETE FROM users WHERE id IN ({PLS})'
    c.execute(sql_query , user_ids)
    conn.commit()
    conn.close()

    return jsonify({"success": True})   

@app.route('/add_admin', methods = ['POST'])
def add_admin():
    data = request.get_json()
    user_ids = data.get("user_ids",[]) 
    print("mohaned",user_ids)
     # يستقبل كل الـ IDs
    if not user_ids:
        return jsonify({"success": False ,"error":"المهمه غير موجوده"} )
    conn = sqlite3.connect("tasks.db")
    c = conn.cursor()
    PLS = ','.join(['?']*len(user_ids))
    sql_query =f" UPDATE users SET role = 'admin' WHERE id IN ({PLS}) "
    c.execute(sql_query , user_ids)
    # c.execute(" UPDATE users SET role = 'admin' WHERE id = ? ",(user_ids[0],))

    conn.commit()
    conn.close()

    return jsonify({"success": True})   

@app.route('/add_user', methods = ['POST'])
def add_user():
    data = request.get_json()
    user_ids = data.get("user_ids",[]) 
    print("mohaned",user_ids)
     # يستقبل كل الـ IDs
    if not user_ids:
        return jsonify({"success": False ,"error":"المهمه غير موجوده"} )
    conn = sqlite3.connect("tasks.db")
    c = conn.cursor()
    
    PLS = ','.join(['?']*len(user_ids))
    sql_query =f" UPDATE users SET role = 'user' WHERE id IN ({PLS}) "
    c.execute(sql_query , user_ids)

    conn.commit()
    conn.close()

    return jsonify({"success": True})   


@app.route('/register', methods = ['POST'])
def register():
    data = request.get_json()
    if not data:
        return jsonify({'error':'no json data recived'})
    username = data.get('username')
    password = data.get('password')
    email = data.get('email')
    if not username or not email or not password:
        return jsonify({'error':'usarname,email and password_hash are required'})
    hashed_password = generate_password_hash(password)
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    try:
        c.execute(" INSERT INTO users (username,password_hash,email,role) VALUES(?,?,?,?)",
        (username,hashed_password,email,'user'))
        conn.commit()
        return jsonify({'success':'username registered successfully'})
    except sqlite3.IntegrityError:
        return jsonify({'error':'usarname already exists '})
        conn.close()

@app.route('/login', methods = ['POST'])
def loge():
    data = request.get_json()
    if not data:
        return jsonify({'error':'no json data recived'})
    ind = data.get('U_E')
    password = data.get('password')
    if not ind or not password:
        return jsonify({'error':'usarname,email and password are required'})
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    c.execute(" SELECT id, username , password_hash FROM users WHERE username =? OR email =?" , (ind,ind) )
    user= c.fetchone()
    conn.close()

    if user:
        user_id,username,password_hash = user
        if check_password_hash(password_hash,password):
            session['user_id']= user_id
            session['username'] = username
            return jsonify({'success':'login success','username': username})

        
    return jsonify({'error':'Invalid username/email or password '})

@app.route('/logout', methods = ['POST'])
def logout():
    session.pop('user_id', 'None')
    session.pop('username', 'None')
    return jsonify({'success':'logged out successfully'})

@app.route('/user_page')
def user_page():
    conn = sqlite3.connect('tasks.db')
    c = conn.cursor()
    users = c.execute('''SELECT  users.username , COUNT(tasks.id) as task_count
     FROM users 
      LEFT JOIN tasks ON users.id = tasks.user_id 
      WHERE users.id = ?  GROUP BY users.id''',(session['user_id'],)).fetchall()
    conn.close()
    print("user:", users)
    return jsonify(users)




if __name__ =="__main__":
    init_db()
    app.run(debug=True)

