# twitter-backend — live run log

Date (UTC): 2026-12-02 18:36:32
Server: in-memory MongoDB via `npm run dev:memory` (mongodb-memory-server), port 3000
Note: JWTs below are redacted to <JWT>; they were dev-only tokens signed with a random local secret.

## 1. GET /health

**GET /health** — HTTP 200

```json
{"status":"ok"}
```
## 2. POST /signup (Alice)

**POST /signup Alice** — HTTP 201

```json
{"success":true,"message":"User created successfully","data":{"user":{"name":"Alice","email":"alice@example.com","_id":"6b1065301cda61d2b735f03f","createdAt":"2026-12-02T18:36:32.442Z","updatedAt":"2026-12-02T18:36:32.442Z","__v":0}}}
```
## 3. POST /signup duplicate email (expect 400)

**POST /signup duplicate** — HTTP 400

```json
{"success":false,"message":"User with this email already exists","error":"User with this email already exists"}
```
## 4. POST /signup missing fields (expect 400)

**POST /signup missing fields** — HTTP 400

```json
{"success":false,"message":"Name, email and password are required","error":"Name, email and password are required"}
```
## 5. POST /login wrong password (expect 401)

**POST /login wrong password** — HTTP 401

```json
{"success":false,"message":"Invalid email or password","error":"Invalid email or password"}
```
## 6. POST /login correct

**POST /login Alice** — HTTP 200

```json
{"success":true,"message":"Login successful","data":{"token":"<JWT>"}}
```
## 7. POST /login Bob

**POST /login Bob** — HTTP 200

```json
{"success":true,"message":"Login successful","data":{"token":"<JWT>"}}
```
## 8. POST /tweets no token (expect 401)

**POST /tweets no token** — HTTP 401

```json
{"success":false,"message":"Unauthorized access","error":"Unauthorized access"}
```
## 9. POST /tweets empty content (expect 400)

**POST /tweets empty** — HTTP 400

```json
{"success":false,"message":"Tweet content is required","error":"Tweet content is required"}
```
## 10. POST /tweets 281 chars (expect 400)

**POST /tweets 281 chars** — HTTP 400

```json
{"success":false,"message":"Tweet cannot be more than 280 characters","error":"Tweet cannot be more than 280 characters"}
```
## 11. POST /tweets valid + mass-assignment attempt (author must be Alice, likes empty, _id server-generated)

**POST /tweets valid** — HTTP 201

```json
{"success":true,"message":"Tweet created successfully","data":{"content":"Hello world #hello #hello #NodeJS","user":"6b1065301cda61d2b735f03f","likes":[],"comments":[],"_id":"6b1065311cda61d2b735f041","createdAt":"2026-12-02T18:36:33.327Z","updatedAt":"2026-12-02T18:36:33.327Z","__v":0}}
```
## 12. POST /tweets second tweet reusing #hello (expect 201)

**POST /tweets reuse hashtag** — HTTP 201

```json
{"success":true,"message":"Tweet created successfully","data":{"content":"Second tweet #hello","user":"6b1065301cda61d2b735f03f","likes":[],"comments":[],"_id":"6b1065311cda61d2b735f044","createdAt":"2026-12-02T18:36:33.373Z","updatedAt":"2026-12-02T18:36:33.373Z","__v":0}}
```
## 13. GET /tweets?page=1&limit=20

**GET /tweets** — HTTP 200

```json
{"success":true,"message":"Tweets fetched successfully","data":{"tweets":[{"_id":"6b1065311cda61d2b735f044","content":"Second tweet #hello","user":{"_id":"6b1065301cda61d2b735f03f","name":"Alice","email":"alice@example.com"},"likes":[],"comments":[],"createdAt":"2026-12-02T18:36:33.373Z","updatedAt":"2026-12-02T18:36:33.373Z","__v":0},{"_id":"6b1065311cda61d2b735f041","content":"Hello world #hello #hello #NodeJS","user":{"_id":"6b1065301cda61d2b735f03f","name":"Alice","email":"alice@example.com"},"likes":[],"comments":[],"createdAt":"2026-12-02T18:36:33.327Z","updatedAt":"2026-12-02T18:36:33.327Z","__v":0}],"total":2,"page":1,"limit":20}}
```
## 14. GET /tweets/:id

**GET /tweets/:id** — HTTP 200

```json
{"success":true,"message":"Tweet fetched successfully","data":{"_id":"6b1065311cda61d2b735f041","content":"Hello world #hello #hello #NodeJS","user":{"_id":"6b1065301cda61d2b735f03f","name":"Alice","email":"alice@example.com"},"likes":[],"comments":[],"createdAt":"2026-12-02T18:36:33.327Z","updatedAt":"2026-12-02T18:36:33.327Z","__v":0,"likeCount":0}}
```
## 15. GET /tweets/abc malformed id (expect 400)

**GET /tweets/abc** — HTTP 400

```json
{"success":false,"message":"Invalid tweet id","error":"Invalid tweet id"}
```
## 16. GET /tweets/000...099 unknown id (expect 404)

**GET /tweets/unknown** — HTTP 404

```json
{"success":false,"message":"Tweet not found","error":"Tweet not found"}
```
## 17. POST /likes/toggle add like

**POST /likes/toggle add** — HTTP 200

```json
{"success":true,"message":"Like status updated successfully","data":{"isAdded":true}}
```
## 18. POST /likes/toggle remove like

**POST /likes/toggle remove** — HTTP 200

```json
{"success":true,"message":"Like status updated successfully","data":{"isAdded":false}}
```
## 19. POST /likes/toggle modelType=Comment (expect 400)

**POST /likes/toggle Comment** — HTTP 400

```json
{"success":false,"message":"Likes on Comment are not supported","error":"Likes on Comment are not supported"}
```
## 20. POST /likes/toggle malformed modelId (expect 400)

**POST /likes/toggle malformed id** — HTTP 400

```json
{"success":false,"message":"Invalid modelId","error":"Invalid modelId"}
```
## 21. POST /likes/toggle unknown tweet (expect 404)

**POST /likes/toggle unknown** — HTTP 404

```json
{"success":false,"message":"Tweet not found","error":"Tweet not found"}
```
## 22. POST /comments on tweet

**POST /comments** — HTTP 201

```json
{"success":true,"message":"Comment created successfully","data":{"comment":{"content":"Nice tweet!","userEmail":"6b1065301cda61d2b735f040","onModel":"Tweet","commentable":"6b1065311cda61d2b735f041","comments":[],"_id":"6b1065311cda61d2b735f047","createdAt":"2026-12-02T18:36:33.774Z","updatedAt":"2026-12-02T18:36:33.774Z","__v":0}}}
```
## 23. POST /comments empty content (expect 400)

**POST /comments empty** — HTTP 400

```json
{"success":false,"message":"Comment content is required","error":"Comment content is required"}
```
## 24. POST /comments malformed modelId (expect 400)

**POST /comments malformed id** — HTTP 400

```json
{"success":false,"message":"Invalid modelId","error":"Invalid modelId"}
```
## 25. GET /tweets/:id after like + comment (likeCount 1, 1 comment)

**GET /tweets/:id again** — HTTP 200

```json
{"success":true,"message":"Tweet fetched successfully","data":{"_id":"6b1065311cda61d2b735f041","content":"Hello world #hello #hello #NodeJS","user":{"_id":"6b1065301cda61d2b735f03f","name":"Alice","email":"alice@example.com"},"likes":["6b1065311cda61d2b735f046"],"comments":[{"_id":"6b1065311cda61d2b735f047","content":"Nice tweet!","userEmail":"6b1065301cda61d2b735f040","createdAt":"2026-12-02T18:36:33.774Z","updatedAt":"2026-12-02T18:36:33.774Z"}],"createdAt":"2026-12-02T18:36:33.327Z","updatedAt":"2026-12-02T18:36:33.775Z","__v":4,"likeCount":1}}
```
## 26. GET /users/:id (must not include password)

**GET /users/:id** — HTTP 200

```json
{"success":true,"message":"User fetched successfully","data":{"user":{"_id":"6b1065301cda61d2b735f03f","name":"Alice","email":"alice@example.com","createdAt":"2026-12-02T18:36:32.442Z","updatedAt":"2026-12-02T18:36:32.442Z","__v":0}}}
```
## 27. GET /users/abc (expect 400)

**GET /users/abc** — HTTP 400

```json
{"success":false,"message":"Invalid user id","error":"Invalid user id"}
```
## 28. DELETE /tweets/:id as non-owner Bob (expect 403)

**DELETE /tweets/:id non-owner** — HTTP 403

```json
{"success":false,"message":"You can only delete your own tweets","error":"You can only delete your own tweets"}
```
## 29. DELETE /tweets/:id as owner Alice

**DELETE /tweets/:id owner** — HTTP 200

```json
{"success":true,"message":"Tweet deleted successfully","data":{"deletedTweetId":"6b1065311cda61d2b735f041"}}
```
## 30. GET /tweets/:id after delete (expect 404)

**GET deleted tweet** — HTTP 404

```json
{"success":false,"message":"Tweet not found","error":"Tweet not found"}
```
## 31. GET /nonexistent (expect JSON 404)

**GET /nonexistent** — HTTP 404

```json
{"success":false,"message":"Route not found","error":"Route not found"}
```

## 32. Direct DB verification (via mongoose against the in-memory instance)

- Hashtag docs after the run: `[{"title":"hello","tweets":1},{"title":"nodejs","tweets":0}]`
  - Only ONE "hello" doc exists despite "#hello #hello" in tweet 1 and a second tweet reusing #hello — dedupe confirmed.
  - "hello" still links 1 tweet (tweet 2); "nodejs" links 0 after tweet 1 was deleted (empty doc kept, harmless).
- Deleted tweet no longer in DB; 0 comments and 0 likes left for it — delete cascade confirmed.
