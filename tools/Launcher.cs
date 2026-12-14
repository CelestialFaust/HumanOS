using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("HumanOS")]
[assembly: AssemblyProduct("HumanOS")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyCompany("CelestialFaust")]

internal static class Launcher
{
    // A stable URL lets the browser reuse its local save across launches.
    private static string InstallPage()
    {
        string directory = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "HumanOS");
        Directory.CreateDirectory(directory);
        string final = Path.Combine(directory, "HumanOS.html");
        string temp = Path.Combine(directory, Guid.NewGuid().ToString("N") + ".tmp");
        try
        {
            using (var input = Assembly.GetExecutingAssembly().GetManifestResourceStream("HumanOS.html"))
            using (var output = new FileStream(temp, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                input.CopyTo(output);
            if (File.Exists(final)) File.Replace(temp, final, null);
            else File.Move(temp, final);
        }
        finally
        {
            if (File.Exists(temp)) File.Delete(temp);
        }
        return final;
    }

    [STAThread]
    private static void Main()
    {
        try
        {
            string path = InstallPage();
            string[] roots = {
                Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
                Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
            };
            foreach (string root in roots)
            {
                string edge = Path.Combine(root, @"Microsoft\Edge\Application\msedge.exe");
                if (!File.Exists(edge)) continue;
                try
                {
                    Process.Start(new ProcessStartInfo(edge, "--app=\"" + new Uri(path).AbsoluteUri + "\"")
                    {
                        UseShellExecute = false
                    });
                    return;
                }
                catch (System.ComponentModel.Win32Exception) { }
            }
            Process.Start(new ProcessStartInfo(path) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            MessageBox.Show("请试用离线 HTML 版。\nTry the offline HTML edition.\n\n" + ex.Message,
                "HumanOS", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}
