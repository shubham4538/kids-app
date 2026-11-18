# Ubuntu setup

Step-by-step setup for running this project on an Ubuntu laptop (tested steps target **Ubuntu 22.04 / 24.04**). It installs everything from the terminal, without needing Android Studio. Commands are run in a normal terminal unless marked otherwise.

What you end up with:

| Tool | Version |
|---|---|
| Node.js | 24.x (via nvm) |
| JDK | 17 |
| Android SDK | platform-tools, platform 36, build-tools 36 |
| Supabase CLI | via `npx`, nothing to install |

---

## 1. System packages

```bash
sudo apt update
sudo apt install -y git curl unzip zip build-essential openjdk-17-jdk
```

Check Java:

```bash
java -version    # should print 17.x
```

If several JDKs are installed, pick 17:

```bash
sudo update-alternatives --config java
```

---

## 2. Node.js 24 (via nvm)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source ~/.bashrc
nvm install 24
nvm alias default 24
node -v    # v24.x
npm -v
```

---

## 3. Android SDK (command line, no Android Studio)

### 3.1 Download the command-line tools

Get the current **Command line tools only → Linux** zip link from <https://developer.android.com/studio#command-tools>, then:

```bash
mkdir -p ~/Android/Sdk/cmdline-tools
cd ~/Android/Sdk/cmdline-tools
curl -o tools.zip "<paste the commandlinetools-linux-..._latest.zip link here>"
unzip tools.zip && rm tools.zip
mv cmdline-tools latest      # the SDK expects cmdline-tools/latest/bin
```

### 3.2 Environment variables

Add to the end of `~/.bashrc` (or `~/.zshrc`):

```bash
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export ANDROID_HOME=$HOME/Android/Sdk
export ANDROID_SDK_ROOT=$ANDROID_HOME
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator
```

Reload and check:

```bash
source ~/.bashrc
sdkmanager --version
```

On ARM laptops the JDK folder is `java-17-openjdk-arm64`; check with `ls /usr/lib/jvm`.

### 3.3 Install SDK packages and accept licenses

```bash
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
yes | sdkmanager --licenses
adb version
```

The NDK and CMake are downloaded by Gradle automatically on the first build (that is why the first build is slow).

---

## 4. Let Ubuntu see the phone over USB

Without this, `adb devices` shows `no permissions`.

```bash
sudo apt install -y android-sdk-platform-tools-common   # installs Android udev rules
sudo usermod -aG plugdev $USER
```

**Log out and back in** (or reboot) so the group change applies.

On the phone:

1. Settings → About phone → tap **Build number** 7 times.
2. Settings → Developer options → turn on **USB debugging** (and optionally **Stay awake**).
3. Connect the USB cable, set USB mode to **File transfer**, and tap **Allow** on the "Allow USB debugging?" prompt.

Check:

```bash
adb devices -l
# TSSW...  device  product:...  model:RMX3868 ...
```

If it still says `unauthorized`, unplug, replug, and accept the prompt on the phone. If it says `no permissions`, run `adb kill-server && adb start-server` after logging back in.

---

## 5. File watcher limit (Metro)

Metro watches many files; Ubuntu's default limit is too low and causes `ENOSPC: System limit for number of file watchers reached`.

```bash
echo "fs.inotify.max_user_watches=524288" | sudo tee /etc/sysctl.d/99-metro.conf
sudo sysctl --system
```

---

## 6. Get the project

```bash
git clone git@github.com:shubham4538/kids-learning-app.git
cd kids-learning-app
npm install
```

(For `git@github.com:` URLs, add your SSH key to GitHub first: `ssh-keygen -t ed25519` then paste `~/.ssh/id_ed25519.pub` into GitHub → Settings → SSH keys. Or clone with the `https://` URL.)

---

## 7. Environment file

```bash
cp .env.example .env.local
nano .env.local
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

Values are in Supabase Dashboard → Project Settings → API. Use the **publishable** key only.

---

## 8. Database migrations (only if the Supabase project is new)

Skip this if the project you point at already has the migrations applied. Otherwise:

```bash
export DB_URL="postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"

npx supabase migration list --db-url "$DB_URL"     # what is already applied
npx supabase db push --dry-run --db-url "$DB_URL"  # preview
npx supabase db push --db-url "$DB_URL"            # apply
```

Use the **Session pooler** string from Dashboard → Connect, and URL-encode special characters in the password (`@` → `%40`). Phone login and test numbers also need to be set up once; see section 4.1 in the main [README](../README.md).

---

## 9. Build and install the app on the phone

```bash
npx expo run:android --device "<model from adb devices -l>"
# e.g. npx expo run:android --device "RMX3868"
```

- The first build takes 10–25 minutes (Gradle, NDK, CMake downloads). Later builds take 1–3 minutes.
- Only rebuild after adding native packages or changing `app.json` plugins.

This also starts Metro. For later sessions you only need step 10.

---

## 10. Run the app (every day)

```bash
cd kids-learning-app
npx expo start --dev-client
adb reverse tcp:8081 tcp:8081
```

Open **kids-learning-app** on the phone (or press `a` in the Metro terminal).

Metro keys: `r` reload, `m` dev menu, `j` debugger, `a` open on Android.

Port 8081 already in use (`sudo lsof -i :8081` shows what)? Use another port:

```bash
npx expo start --dev-client --port 8082
adb reverse tcp:8082 tcp:8082
```

**Over Wi-Fi instead of USB:** laptop and phone on the same network, run `npx expo start --dev-client`, and scan the QR code from the dev-client app. If the phone can't connect, allow the port through the firewall: `sudo ufw allow 8081/tcp`.

---

## 11. Optional: Android emulator instead of a phone

Needs hardware virtualization (KVM):

```bash
sudo apt install -y qemu-kvm
sudo usermod -aG kvm $USER     # log out and back in afterwards

sdkmanager "emulator" "system-images;android-36;google_apis;x86_64"
avdmanager create avd -n pixel -k "system-images;android-36;google_apis;x86_64" -d pixel_7
emulator -avd pixel &
```

Then run step 9 without `--device`, or press `a` in Metro.

---

## 12. Useful commands

```bash
npx tsc --noEmit                    # type-check
npm run lint                        # lint
node scripts/generate-sounds.js     # regenerate sound effects
npx expo install <package>          # add a package at the SDK-compatible version
npx expo run:android --variant release   # local release build
```

---

## 13. Ubuntu troubleshooting

| Problem | Fix |
|---|---|
| `adb devices` shows `no permissions` | Step 4 (udev rules + `plugdev` group), then log out and in |
| `adb devices` shows `unauthorized` | Unlock the phone and tap **Allow** on the debugging prompt |
| `SDK location not found` | `ANDROID_HOME` not set in this shell; `source ~/.bashrc` |
| `Unsupported class file major version` | Wrong Java; `sudo update-alternatives --config java` → 17 |
| `ENOSPC: System limit for number of file watchers` | Step 5 |
| Gradle `timeout` downloading | Retry; on slow networks run `./android/gradlew --stop` and build again |
| `Could not find device with name` | Use the model name from `adb devices -l`, not the serial |
| Build killed / laptop freezes | Gradle needs ~4–6 GB RAM; close other apps, or add `org.gradle.jvmargs=-Xmx3g` to `android/gradle.properties` |
| App shows old code | Press `r` in Metro or reopen the app |
| `.env.local` change ignored | `npx expo start --dev-client --clear` |
